import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const firebaseProjectId = firebaseConfig.projectId;

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export async function signInWithGoogle(): Promise<User | null> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    const code = (error as { code?: string })?.code;
    const isTopLevelWindow = typeof window !== 'undefined' && window.self === window.top;
    if (code === 'auth/popup-blocked' && isTopLevelWindow) {
      await signInWithRedirect(auth, googleProvider);
      return null;
    }
    throw error;
  }
}

export async function checkGoogleRedirectResult(): Promise<User | null> {
  const result = await getRedirectResult(auth);
  return result?.user || null;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  return result.user;
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName?: string
): Promise<{ user: User; verificationSent: boolean }> {
  const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const cleanName = displayName?.trim();
  if (cleanName) {
    await updateProfile(result.user, { displayName: cleanName });
  }
  let verificationSent = false;
  try {
    await sendEmailVerification(result.user);
    verificationSent = true;
  } catch {
    verificationSent = false;
  }
  return { user: result.user, verificationSent };
}

export async function sendPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function resendVerificationEmail(user: User): Promise<void> {
  await sendEmailVerification(user);
}

export async function refreshCurrentUser(): Promise<User | null> {
  if (!auth.currentUser) return null;
  await auth.currentUser.reload();
  await auth.currentUser.getIdToken(true);
  return auth.currentUser;
}

export function formatAuthError(
  error: unknown,
  context: 'google' | 'email' | 'reset' = 'email'
): string {
  const code = (error as { code?: string })?.code || '';
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Correo electrónico o contraseña incorrectos. Verifica tus datos o usa "¿Olvidaste tu contraseña?".';
    case 'auth/invalid-email':
      return 'El formato del correo electrónico no es válido.';
    case 'auth/email-already-in-use':
      return 'Ya existe una cuenta con ese correo electrónico. Inicia sesión o recupera tu contraseña.';
    case 'auth/weak-password':
      return 'La contraseña es demasiado corta. Debe tener al menos 6 caracteres.';
    case 'auth/missing-password':
      return 'Introduce tu contraseña para continuar.';
    case 'auth/missing-email':
      return 'Introduce tu correo electrónico.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos seguidos. Espera unos minutos antes de volver a intentarlo.';
    case 'auth/user-disabled':
      return 'Esta cuenta ha sido deshabilitada en Firebase Authentication.';
    case 'auth/unauthorized-domain':
      return `El dominio "${hostname}" no está autorizado en Firebase Authentication. Añádelo en Firebase Console (proyecto ${firebaseProjectId}) → Authentication → Settings → Authorized domains.`;
    case 'auth/popup-blocked':
      return 'El navegador bloqueó la ventana emergente de Google. Puedes usar usuario y contraseña o permitir ventanas emergentes.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Se cerró la ventana de acceso antes de completar el inicio de sesión.';
    case 'auth/operation-not-allowed':
      if (context === 'google') {
        return `El acceso con Google no está activado en Firebase Authentication (${firebaseProjectId}). Actívalo o entra con correo y contraseña.`;
      }
      return `El método de acceso por Correo electrónico/contraseña no está activado en Firebase Console (proyecto ${firebaseProjectId} → Authentication → Método de acceso).`;
    case 'auth/network-request-failed':
      return 'Error de red al conectar con Firebase. Comprueba tu conexión o bloqueadores de anuncios.';
    default:
      if (context === 'google') {
        return code
          ? `No se pudo iniciar sesión con Google (${code}). Prueba con correo y contraseña o revisa los dominios autorizados.`
          : 'No se pudo completar el inicio de sesión con Google. Inténtalo de nuevo o usa correo y contraseña.';
      }
      if (context === 'reset') {
        return code
          ? `No se pudo enviar el correo de recuperación (${code}).`
          : 'No se pudo enviar el correo de recuperación. Verifica la dirección e inténtalo de nuevo.';
      }
      return code
        ? `No se pudo completar la autenticación (${code}).`
        : 'No se pudo iniciar sesión. Inténtalo de nuevo.';
  }
}

export function formatGoogleAuthError(error: unknown): string {
  return formatAuthError(error, 'google');
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Error de conexión con Firestore: el cliente está sin conexión.');
    }
  }
}

void testConnection();
