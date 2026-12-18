import { requireOptionalNativeModule } from 'expo';

interface PasswordManager {
  pick(immediate: boolean): Promise<{ email?: string; password?: string } | null>;
  save(email: string, password: string): Promise<void>;
}

// Absent on iOS, Expo Go and older binaries. Keep standard system autofill available.
const passwordManager = requireOptionalNativeModule<PasswordManager>('RestoraPasswords');
export default passwordManager;
