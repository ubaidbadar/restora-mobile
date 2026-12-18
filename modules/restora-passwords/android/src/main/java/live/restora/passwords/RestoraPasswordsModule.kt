package live.restora.passwords

import androidx.credentials.CreatePasswordRequest
import androidx.credentials.CredentialManager
import androidx.credentials.GetCredentialRequest
import androidx.credentials.GetPasswordOption
import androidx.credentials.PasswordCredential
import androidx.credentials.exceptions.GetCredentialCancellationException
import androidx.credentials.exceptions.NoCredentialException
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class RestoraPasswordsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("RestoraPasswords")

    AsyncFunction("pick") Coroutine { immediate: Boolean ->
      withContext(Dispatchers.Main) {
        val activity = appContext.throwingActivity
        val request = GetCredentialRequest.Builder()
          .addCredentialOption(GetPasswordOption(isAutoSelectAllowed = false))
          .setPreferImmediatelyAvailableCredentials(immediate)
          .build()
        try {
          val result = CredentialManager.create(activity).getCredential(activity, request)
          val password = result.credential as? PasswordCredential ?: return@withContext null
          mapOf("email" to password.id, "password" to password.password)
        } catch (_: GetCredentialCancellationException) {
          null
        } catch (_: NoCredentialException) {
          emptyMap<String, String>()
        }
      }
    }

    AsyncFunction("save") Coroutine { email: String, password: String ->
      withContext(Dispatchers.Main) {
        val activity = appContext.throwingActivity
        CredentialManager.create(activity).createCredential(activity, CreatePasswordRequest(email, password, preferImmediatelyAvailableCredentials = true))
        Unit
      }
    }
  }
}
