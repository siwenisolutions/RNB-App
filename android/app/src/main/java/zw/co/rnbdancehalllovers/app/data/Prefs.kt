package zw.co.rnbdancehalllovers.app.data

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.core.stringSetPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.store by preferencesDataStore("rdl")

data class UserPrefs(
    val onboarded: Boolean = false,
    val sound: String = "all",
    val city: String = "",
    val wants: Set<String> = emptySet(),
    val saved: Set<String> = emptySet(),
    /* posts you reported, and by12 for a person you blocked */
    val hidden: Set<String> = emptySet(),
    val following: Boolean = false,
    val news: Boolean = false,
    /* stories already looked at */
    val stories: Set<String> = emptySet(),
    /* the events this phone gets a reminder for (someone here holds a ticket) */
    val reminders: Set<String> = emptySet(),
)

/* Choices made on this phone only. Nothing here leaves the device. */
class Prefs(private val context: Context) {
    private val ONBOARDED = booleanPreferencesKey("onboarded")
    private val SOUND = stringPreferencesKey("sound")
    private val CITY = stringPreferencesKey("city")
    private val WANTS = stringSetPreferencesKey("wants")
    private val SAVED = stringSetPreferencesKey("saved")
    private val HIDDEN = stringSetPreferencesKey("hidden")
    private val NEWS = booleanPreferencesKey("news")
    private val STORIES = stringSetPreferencesKey("stories")
    private val REMINDERS = stringSetPreferencesKey("reminders")
    private val FOLLOW = booleanPreferencesKey("follow_official")

    val flow: Flow<UserPrefs> = context.store.data.map {
        UserPrefs(it[ONBOARDED] ?: false, it[SOUND] ?: "all", it[CITY] ?: "", it[WANTS] ?: emptySet(),
            it[SAVED] ?: emptySet(), it[HIDDEN] ?: emptySet(), it[FOLLOW] ?: false, it[NEWS] ?: false, it[STORIES] ?: emptySet(), it[REMINDERS] ?: emptySet())
    }

    suspend fun finishOnboarding(sound: String, city: String, wants: Set<String>) = context.store.edit {
        it[ONBOARDED] = true; it[SOUND] = sound; it[CITY] = city; it[WANTS] = wants
    }
    suspend fun toggleSaved(id: String) = context.store.edit { val s = it[SAVED] ?: emptySet(); it[SAVED] = if (id in s) s - id else s + id }
    suspend fun hide(id: String) = context.store.edit { it[HIDDEN] = (it[HIDDEN] ?: emptySet()) + id }
    suspend fun setNews(on: Boolean) = context.store.edit { it[NEWS] = on }
    suspend fun sawStory(key: String) = context.store.edit { val s = it[STORIES] ?: emptySet(); if (key !in s) it[STORIES] = (if (s.size > 300) emptySet() else s) + key }
    suspend fun setReminders(events: Set<String>) = context.store.edit { it[REMINDERS] = events }
    suspend fun setFollowing(on: Boolean) = context.store.edit { it[FOLLOW] = on }
}
