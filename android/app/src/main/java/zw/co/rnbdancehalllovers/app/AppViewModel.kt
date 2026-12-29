package zw.co.rnbdancehalllovers.app

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import zw.co.rnbdancehalllovers.app.data.Content
import zw.co.rnbdancehalllovers.app.data.Music
import zw.co.rnbdancehalllovers.app.data.Social
import zw.co.rnbdancehalllovers.app.data.UserPrefs
import zw.co.rnbdancehalllovers.app.util.Push

class AppViewModel(app: Application) : AndroidViewModel(app) {
    private val rdl = app as RdlApp
    val content: StateFlow<Content> = rdl.repo.content
    val prefs: StateFlow<UserPrefs?> = rdl.prefs.flow.stateIn(viewModelScope, SharingStarted.Eagerly, null)
    val refreshing = MutableStateFlow(false)
    val offline = MutableStateFlow(false)
    val social: Social = rdl.social
    /* the login sheet, and the short message at the top of the screen */
    val askLogin = MutableStateFlow(false)
    /* which part of the feed is open: posts, reels or music */
    val feedView = MutableStateFlow("posts")
    val message = MutableStateFlow<String?>(null)
    val music = Music(app, viewModelScope) { say(it) }
    override fun onCleared() = music.release()

    init {
        viewModelScope.launch {
            rdl.repo.loadCached()
            refresh()
        }
    }

    fun refresh() = viewModelScope.launch {
        refreshing.value = true
        val feed = launch { social.load() }
        offline.value = !rdl.repo.refresh()
        feed.join()
        syncReminders()
        refreshing.value = false
    }

    fun finishOnboarding(sound: String, city: String, wants: Set<String>) = viewModelScope.launch { rdl.prefs.finishOnboarding(sound, city, wants) }
    fun toggleSaved(id: String) = viewModelScope.launch { rdl.prefs.toggleSaved(id) }
    fun like(key: String) { if (!needsLogin()) viewModelScope.launch { social.like(key)?.let { say(it) } } }
    fun sawStory(key: String) = viewModelScope.launch { rdl.prefs.sawStory(key) }
    fun hide(id: String) = viewModelScope.launch { rdl.prefs.hide(id) }
    /* Opens the login when nobody is logged in. True means "stop here". */
    fun needsLogin(): Boolean = !social.state.value.signedIn.also { if (!it) askLogin.value = true }
    fun say(text: String) = viewModelScope.launch { message.value = text; delay(3500); if (message.value == text) message.value = null }
    /* Joins the reminder group of every event someone here holds a ticket for, and leaves the others. */
    private suspend fun syncReminders() {
        if (!Push.on) return
        val now = social.ticketEvents() ?: return
        val before = rdl.prefs.flow.first().reminders
        (now - before).forEach { Push.join("event-$it", true) }
        (before - now).forEach { Push.join("event-$it", false) }
        if (now != before) rdl.prefs.setReminders(now)
    }
    fun setNews(on: Boolean) = viewModelScope.launch { Push.join("news", on); rdl.prefs.setNews(on); say(if (on) "Event news is on" else "Event news is off") }
    fun setFollowing(on: Boolean) = viewModelScope.launch { rdl.prefs.setFollowing(on) }
}
