package zw.co.rnbdancehalllovers.app.data

import android.content.Context
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.exoplayer.ExoPlayer
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import okhttp3.OkHttpClient
import okhttp3.Request
import java.net.URI
import java.net.URLEncoder
import java.util.concurrent.TimeUnit

/* 30-second previews from Deezer's public catalogue, the same playlists as the web app (songs.js there).
   Full songs play in Spotify. Preview links stop working after a quarter of an hour, so an older one is asked for again. */
@Serializable private class DzArtist(val id: Long = 0, val name: String = "", @SerialName("picture_medium") val picture: String = "")
@Serializable private class DzAlbum(val id: Long = 0, val title: String = "", @SerialName("cover_medium") val cover: String = "")
@Serializable private class DzTrack(val id: Long = 0, val title: String = "", @SerialName("title_short") val short: String = "", val preview: String = "", val artist: DzArtist = DzArtist(), val album: DzAlbum = DzAlbum())
@Serializable private class DzList(val data: List<DzTrack> = emptyList())

data class Song(val id: Long, val title: String, val artist: String, val artistId: Long, val face: String, val album: String, val albumId: Long, val art: String, val preview: String, val at: Long) {
    val bigArt get() = art.replace("250x250", "500x500")
    val spotify get() = "https://open.spotify.com/search/" + URLEncoder.encode("$artist $title", "UTF-8").replace("+", "%20")
}

/* [id]: the Deezer playlist */
class Shelf(id: String, val dancehall: Boolean, val name: String, val line: String) { val key = "playlist/$id/tracks" }
/* A list someone opened: a playlist, an album or everything by an artist. */
class SongList(val key: String, val title: String, val line: String, val art: String)

val SHELVES = listOf(
    Shelf("2021225582", false, "Fresh R&B", "New songs every week"),
    Shelf("3120984686", true, "Dancehall", "The biggest riddims"),
    Shelf("1999466402", false, "R&B hits", "What everyone plays"),
    Shelf("5752833402", true, "Zim dancehall", "From right here"),
    Shelf("1699545511", false, "R&B rewind", "The ones you know by heart"),
    Shelf("2021626162", false, "2000s R&B", "Early 2000s"),
    Shelf("10560864442", true, "Bashment", "For the dance floor"),
    Shelf("15102274843", false, "90s R&B", "Old school"),
    Shelf("4975764148", false, "Slow jams", "Late at night"),
    Shelf("1503415633", true, "Reggae hits", "Easy and warm"),
    Shelf("888509571", false, "R&B club jams", "Turn it up"),
    Shelf("3196481502", false, "Chill R&B", "Take it slow"),
    Shelf("2042023484", true, "New reggae", "Just out"),
    Shelf("1314725125", false, "R&B essentials", "Start here"),
    Shelf("1786922822", false, "R&B new gen", "The next names"),
    Shelf("2448918882", true, "Reggae essentials", "The classics"),
    Shelf("2221494902", true, "80s reggae", "Lovers rock and roots"),
)
private val PICKS = listOf(
    Triple("Brent Faiyaz", "Dead Man Walking", false),
    Triple("SZA", "Kill Bill", false),
    Triple("Summer Walker", "Playing Games", false),
    Triple("Usher", "Yeah", false),
    Triple("Beyonce", "Love On Top", false),
    Triple("Daniel Caesar", "Best Part", false),
    Triple("Chris Brown", "Under The Influence", false),
    Triple("Sean Paul", "Temperature", true),
    Triple("Koffee", "Toast", true),
    Triple("Shaggy", "Boombastic", true),
    Triple("Spice", "So Mi Like It", true),
    Triple("Beenie Man", "Who Am I", true),
)

class Music(private val context: Context, private val scope: CoroutineScope, private val say: (String) -> Unit) {
    val lists = mutableStateMapOf<String, List<Song>>()
    val failed = mutableStateMapOf<String, Boolean>()
    var picks by mutableStateOf<List<Pair<Song, Boolean>>>(emptyList()); private set
    var song by mutableStateOf<Song?>(null); private set
    var playing by mutableStateOf(false); private set
    var loading by mutableStateOf(false); private set
    /* which cover of the fan is in front, the kind of music chosen, and the list that is open */
    var fan by mutableIntStateOf(0)
    var kind by mutableStateOf("all")
    var open by mutableStateOf<SongList?>(null)
    private var queue: List<Song> = emptyList()
    private var skipped = 0
    private val busy = mutableSetOf<String>()
    private val json = Json { ignoreUnknownKeys = true; coerceInputValues = true; explicitNulls = false }
    private val http = OkHttpClient.Builder().callTimeout(15, TimeUnit.SECONDS).build()

    val shelves get() = SHELVES.filter { kind == "all" || (kind == "dancehall") == it.dancehall }
    val fanSongs get() = lists[shelves.first().key].orEmpty().take(15)
    val albums get() = shelves.flatMap { lists[it.key].orEmpty() }.filter { it.albumId > 0 && it.art.isNotEmpty() }.distinctBy { it.albumId }
    val artists get() = shelves.flatMap { lists[it.key].orEmpty() }.filter { it.artistId > 0 && it.face.isNotEmpty() }.distinctBy { it.artistId }

    /* Only the music service's own secure addresses are ever opened. */
    private fun safe(url: String) = url.takeIf { u -> runCatching { URI(u).let { it.scheme == "https" && it.host.orEmpty().endsWith(".dzcdn.net") } }.getOrDefault(false) }.orEmpty()
    private suspend fun get(path: String): String? = withContext(Dispatchers.IO) {
        runCatching { http.newCall(Request.Builder().url("https://api.deezer.com/$path").build()).execute().use { r -> if (r.isSuccessful) r.body?.string() else null } }.getOrNull()
    }
    private fun song(t: DzTrack, from: Song? = null) = safe(t.preview).takeIf { it.isNotEmpty() }?.let {
        Song(t.id, t.short.ifEmpty { t.title }, t.artist.name, t.artist.id, safe(t.artist.picture), from?.album ?: t.album.title, from?.albumId ?: t.album.id, from?.art ?: safe(t.album.cover), it, System.currentTimeMillis())
    }

    /* An album's songs come without its name and cover, so they are taken from [from], the song it was found through. */
    fun load(key: String, from: Song? = null) {
        if (lists.containsKey(key) || !busy.add(key)) return
        scope.launch {
            val found = get("$key?limit=${if (key.startsWith("playlist")) 40 else 50}")?.let { runCatching { json.decodeFromString<DzList>(it).data }.getOrNull() }?.mapNotNull { song(it, from) }.orEmpty()
            if (found.isEmpty()) failed[key] = true else { failed.remove(key); lists[key] = found }
            busy.remove(key)
        }
    }
    fun start() {
        SHELVES.take(6).forEach { load(it.key) }
        if (picks.isEmpty() && busy.add("picks")) scope.launch {
            picks = coroutineScope { PICKS.map { (a, t, d) -> async {
                get("search?limit=1&q=" + URLEncoder.encode("artist:\"$a\" track:\"$t\"", "UTF-8"))?.let { runCatching { json.decodeFromString<DzList>(it).data.firstOrNull() }.getOrNull() }?.let { song(it) }?.let { it to d }
            } }.awaitAll().filterNotNull() }
            busy.remove("picks")
        }
    }
    fun retry() { failed.keys.toList().forEach { failed.remove(it) }; start() }

    private var made: ExoPlayer? = null
    private val player get() = made ?: ExoPlayer.Builder(context).build().also { p ->
        made = p
        p.setAudioAttributes(AudioAttributes.Builder().setUsage(C.USAGE_MEDIA).setContentType(C.AUDIO_CONTENT_TYPE_MUSIC).build(), true)
        p.addListener(object : Player.Listener {
            override fun onIsPlayingChanged(isPlaying: Boolean) { playing = isPlaying; if (isPlaying) { loading = false; skipped = 0 } }
            override fun onPlaybackStateChanged(state: Int) { if (state == Player.STATE_ENDED) step(1) }
            override fun onPlayerError(error: PlaybackException) = broken()
        })
    }
    private fun broken() { loading = false; playing = false; if (skipped++ < 3 && queue.size > 1) { say("This preview will not play. Skipping."); step(1) } else say("The music will not play. Check your connection.") }

    fun play(s: Song, from: List<Song>) {
        if (song?.id == s.id && made?.playbackState == Player.STATE_READY) { if (player.isPlaying) player.pause() else player.play(); return }
        queue = from; song = s; loading = true; made?.pause()
        fanSongs.indexOfFirst { it.id == s.id }.takeIf { it >= 0 }?.let { fan = it }
        scope.launch {
            val url = if (System.currentTimeMillis() - s.at < 600_000) s.preview else get("track/${s.id}")?.let { runCatching { json.decodeFromString<DzTrack>(it) }.getOrNull() }?.let { safe(it.preview) }.orEmpty()
            if (song?.id != s.id) return@launch
            if (url.isEmpty()) return@launch broken()
            player.setMediaItem(MediaItem.fromUri(url)); player.prepare(); player.play()
        }
    }
    fun step(by: Int) {
        if (queue.isEmpty()) return
        val at = queue.indexOfFirst { it.id == song?.id }
        play(queue[(at + by + queue.size) % queue.size], queue)
    }
    fun pause() { made?.pause(); loading = false }
    fun stop() { pause(); song = null }
    fun release() { made?.release(); made = null }
}
