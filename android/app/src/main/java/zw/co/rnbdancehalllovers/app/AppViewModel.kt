package zw.co.rnbdancehalllovers.app

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import zw.co.rnbdancehalllovers.app.data.Content
import zw.co.rnbdancehalllovers.app.data.UserPrefs

class AppViewModel(app: Application) : AndroidViewModel(app) {
    private val rdl = app as RdlApp
    val content: StateFlow<Content> = rdl.repo.content
    val prefs: StateFlow<UserPrefs?> = rdl.prefs.flow.stateIn(viewModelScope, SharingStarted.Eagerly, null)
    val refreshing = MutableStateFlow(false)
    val offline = MutableStateFlow(false)

    init {
        viewModelScope.launch {
            rdl.repo.loadCached()
            refresh()
        }
    }

    fun refresh() = viewModelScope.launch {
        refreshing.value = true
        offline.value = !rdl.repo.refresh()
        refreshing.value = false
    }

    fun finishOnboarding(sound: String, city: String, wants: Set<String>) = viewModelScope.launch { rdl.prefs.finishOnboarding(sound, city, wants) }
    fun toggleSaved(id: String) = viewModelScope.launch { rdl.prefs.toggleSaved(id) }
    fun toggleLiked(id: String) = viewModelScope.launch { rdl.prefs.toggleLiked(id) }
    fun setFollowing(on: Boolean) = viewModelScope.launch { rdl.prefs.setFollowing(on) }
}
