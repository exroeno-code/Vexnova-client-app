package com.vexnovalabs.client.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.vexnovalabs.client.data.sample.*
import com.vexnovalabs.client.domain.model.*
import com.vexnovalabs.client.domain.repository.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch

sealed interface UiState<out T> {
    data object Loading : UiState<Nothing>
    data object Empty : UiState<Nothing>
    data class Success<T>(val data: T) : UiState<T>
    data class Error(val message: String) : UiState<Nothing>
}

data class ClientUiSnapshot(
    val isAuthenticated: Boolean = false,
    val isAuthLoading: Boolean = false,
    val authError: String? = null,
    val profile: CustomerProfile = SampleDataSource.profile,
    val divisions: List<ServiceDivision> = SampleDataSource.divisions,
    val projects: List<Project> = emptyList(),
    val requests: List<ServiceRequest> = emptyList(),
    val tickets: List<SupportTicket> = emptyList(),
    val notifications: List<AppNotification> = SampleDataSource.notifications
)

class MainViewModel(
    private val authRepository: AuthRepository = SampleAuthRepository(),
    private val projectRepository: ProjectRepository = SampleProjectRepository(),
    private val requestRepository: ServiceRequestRepository = SampleServiceRequestRepository(),
    private val supportRepository: SupportRepository = SampleSupportRepository()
) : ViewModel() {

    private val _state = MutableStateFlow(ClientUiSnapshot())
    val state: StateFlow<ClientUiSnapshot> = _state.asStateFlow()

    init {
        val userId = SampleDataSource.profile.userId
        viewModelScope.launch {
            projectRepository.observeProjects(userId).collect { list ->
                _state.update { it.copy(projects = list) }
            }
        }
        viewModelScope.launch {
            requestRepository.observeRequests(userId).collect { list ->
                _state.update { it.copy(requests = list) }
            }
        }
        viewModelScope.launch {
            supportRepository.observeTickets(userId).collect { list ->
                _state.update { it.copy(tickets = list) }
            }
        }
    }

    fun signInWithGoogle() {
        viewModelScope.launch {
            _state.update { it.copy(isAuthLoading = true, authError = null) }
            authRepository.signInWithGoogle()
                .onSuccess { _state.update { it.copy(isAuthenticated = true, isAuthLoading = false) } }
                .onFailure { err -> _state.update { it.copy(isAuthLoading = false, authError = err.message) } }
        }
    }

    fun signOut() {
        viewModelScope.launch {
            authRepository.signOut()
            _state.update { it.copy(isAuthenticated = false) }
        }
    }

    fun submitServiceRequest(input: NewServiceRequestInput) {
        viewModelScope.launch {
            requestRepository.createRequest(_state.value.profile.userId, input)
        }
    }

    fun createSupportTicket(input: NewSupportTicketInput) {
        viewModelScope.launch {
            supportRepository.createTicket(_state.value.profile.userId, input)
        }
    }

    fun replyToTicket(ticketId: String, message: String) {
        viewModelScope.launch {
            supportRepository.replyToTicket(
                ticketId,
                message,
                _state.value.profile.displayName.ifBlank { _state.value.profile.email }
            )
        }
    }

    fun markAllNotificationsRead() {
        _state.update { snapshot ->
            snapshot.copy(notifications = snapshot.notifications.map { it.copy(isRead = true) })
        }
    }

    fun updateDisplayName(rawName: String) {
        val normalized = normalizeDisplayName(rawName)
        _state.update { snapshot ->
            snapshot.copy(
                profile = snapshot.profile.copy(displayName = normalized)
            )
        }
    }
}
