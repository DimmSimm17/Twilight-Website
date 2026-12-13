'use client';
import { createContext, useContext, useEffect, useState } from 'react';

export const LANGS = ['English', 'Español', 'Français', 'Deutsch', '日本語'];
const CODES = ['en', 'es', 'fr', 'de', 'ja'];

// English | Spanish | French | German | Japanese
const ROWS = `
Sign in|Iniciar sesión|Se connecter|Anmelden|ログイン
Sign Out|Cerrar sesión|Se déconnecter|Abmelden|ログアウト
Account|Cuenta|Compte|Konto|アカウント
Language|Idioma|Langue|Sprache|言語
Store coming soon|Tienda próximamente|Boutique bientôt disponible|Store kommt bald|ストアは近日公開
We’re getting everything ready. Check back soon.|Lo estamos preparando todo. Vuelve pronto.|Nous préparons tout. Revenez bientôt.|Wir bereiten alles vor. Schau bald wieder vorbei.|準備中です。またすぐにご確認ください。
Sign in to Twilight|Inicia sesión en Twilight|Connexion à Twilight|Bei Twilight anmelden|Twilightにログイン
Create your account|Crea tu cuenta|Créez votre compte|Erstelle dein Konto|アカウントを作成
Verify your email|Verifica tu correo|Vérifiez votre e-mail|E-Mail bestätigen|メールアドレスを確認
Reset your password|Restablece tu contraseña|Réinitialisez votre mot de passe|Passwort zurücksetzen|パスワードをリセット
Choose a new password|Elige una nueva contraseña|Choisissez un nouveau mot de passe|Neues Passwort wählen|新しいパスワードを設定
Email|Correo electrónico|E-mail|E-Mail|メールアドレス
Password|Contraseña|Mot de passe|Passwort|パスワード
Username|Nombre de usuario|Nom d’utilisateur|Benutzername|ユーザー名
Confirm password|Confirmar contraseña|Confirmer le mot de passe|Passwort bestätigen|パスワードの確認
New password|Nueva contraseña|Nouveau mot de passe|Neues Passwort|新しいパスワード
Confirm new password|Confirmar nueva contraseña|Confirmer le nouveau mot de passe|Neues Passwort bestätigen|新しいパスワードの確認
Verification code|Código de verificación|Code de vérification|Bestätigungscode|確認コード
Continue|Continuar|Continuer|Weiter|続ける
Change|Cambiar|Modifier|Ändern|変更
Forgot password?|¿Olvidaste tu contraseña?|Mot de passe oublié ?|Passwort vergessen?|パスワードをお忘れですか？
New here?|¿Eres nuevo?|Nouveau ici ?|Neu hier?|初めてですか？
Create an account|Crear una cuenta|Créer un compte|Konto erstellen|アカウントを作成
Create account|Crear cuenta|Créer le compte|Konto erstellen|作成する
Already have an account? Sign in|¿Ya tienes cuenta? Inicia sesión|Déjà un compte ? Connectez-vous|Schon ein Konto? Anmelden|アカウントをお持ちの方はログイン
Verify email|Verificar correo|Vérifier l’e-mail|E-Mail bestätigen|確認する
Back to sign in|Volver a iniciar sesión|Retour à la connexion|Zurück zur Anmeldung|ログインに戻る
Enter your email and we will send you a reset code.|Escribe tu correo y te enviaremos un código.|Saisissez votre e-mail pour recevoir un code.|Gib deine E-Mail ein, um einen Code zu erhalten.|メールアドレスを入力すると、コードを送信します。
Send code|Enviar código|Envoyer le code|Code senden|コードを送信
Update password|Actualizar contraseña|Mettre à jour|Passwort aktualisieren|パスワードを更新
Please wait…|Espera…|Veuillez patienter…|Bitte warten…|お待ちください…
Enter your password.|Escribe tu contraseña.|Saisissez votre mot de passe.|Gib dein Passwort ein.|パスワードを入力してください。
Passwords do not match.|Las contraseñas no coinciden.|Les mots de passe ne correspondent pas.|Die Passwörter stimmen nicht überein.|パスワードが一致しません。
Enter the 6-digit code.|Escribe el código de 6 dígitos.|Saisissez le code à 6 chiffres.|Gib den 6-stelligen Code ein.|6桁のコードを入力してください。
Enter a valid email address.|Escribe un correo válido.|Saisissez une adresse e-mail valide.|Gib eine gültige E-Mail-Adresse ein.|有効なメールアドレスを入力してください。
Use 3–20 letters, numbers or underscores.|Usa de 3 a 20 letras, números o guiones bajos.|Utilisez 3 à 20 lettres, chiffres ou tirets bas.|Nutze 3–20 Buchstaben, Zahlen oder Unterstriche.|3〜20文字の英数字か_を使ってください。
Use at least 8 characters.|Usa al menos 8 caracteres.|Utilisez au moins 8 caractères.|Mindestens 8 Zeichen.|8文字以上で入力してください。
We sent a 6-digit code to {email}.|Enviamos un código de 6 dígitos a {email}.|Nous avons envoyé un code à 6 chiffres à {email}.|Wir haben einen 6-stelligen Code an {email} gesendet.|{email}に6桁のコードを送信しました。
If an account exists for {email}, we sent a 6-digit code to it.|Si existe una cuenta para {email}, le enviamos un código de 6 dígitos.|Si un compte existe pour {email}, un code à 6 chiffres lui a été envoyé.|Falls ein Konto für {email} existiert, wurde ein 6-stelliger Code gesendet.|{email}のアカウントがある場合、6桁のコードを送信しました。
Email verified. You can now sign in.|Correo verificado. Ya puedes iniciar sesión.|E-mail vérifié. Vous pouvez vous connecter.|E-Mail bestätigt. Du kannst dich anmelden.|確認できました。ログインできます。
Password updated. Sign in with your new password.|Contraseña actualizada. Inicia sesión con ella.|Mot de passe mis à jour. Connectez-vous.|Passwort aktualisiert. Melde dich damit an.|パスワードを更新しました。ログインしてください。
Something went wrong. Please try again.|Algo salió mal. Inténtalo de nuevo.|Une erreur s’est produite. Réessayez.|Etwas ist schiefgelaufen. Versuche es erneut.|問題が発生しました。もう一度お試しください。
Website accounts are not available yet.|Las cuentas web aún no están disponibles.|Les comptes web ne sont pas encore disponibles.|Website-Konten sind noch nicht verfügbar.|ウェブのアカウントはまだ利用できません。
`.trim().split('\n').map((r) => r.split('|'));

const Ctx = createContext({ lang: 0, setLang: (_: number) => {}, t: (s: string) => s });
export const useT = () => useContext(Ctx);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, set] = useState(0);
  useEffect(() => {
    try {
      const i = CODES.indexOf(localStorage.getItem('lang') ?? '');
      if (i > 0) set(i);
    } catch {}
  }, []);
  useEffect(() => { document.documentElement.lang = CODES[lang]; }, [lang]);
  const setLang = (i: number) => {
    set(i);
    try { localStorage.setItem('lang', CODES[i]); } catch {}
  };
  const t = (s: string) => ROWS.find((r) => r[0] === s)?.[lang] ?? s;
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}
