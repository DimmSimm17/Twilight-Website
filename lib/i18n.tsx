
'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

type Language = {
  name: string;
  code: string;
  dir?: 'ltr' | 'rtl';
};

// All 60 supported language options.
export const LANGUAGES: Language[] = [
  { name: 'English', code: 'en' },
  { name: 'Español', code: 'es' },
  { name: 'Français', code: 'fr' },
  { name: 'Deutsch', code: 'de' },
  { name: '日本語', code: 'ja' },
  { name: 'Português', code: 'pt' },
  { name: 'Italiano', code: 'it' },
  { name: 'Nederlands', code: 'nl' },
  { name: 'Polski', code: 'pl' },
  { name: 'Русский', code: 'ru' },
  { name: 'Українська', code: 'uk' },
  { name: 'Svenska', code: 'sv' },
  { name: 'Norsk', code: 'nb' },
  { name: 'Dansk', code: 'da' },
  { name: 'Suomi', code: 'fi' },
  { name: 'Ελληνικά', code: 'el' },
  { name: 'Čeština', code: 'cs' },
  { name: 'Slovenčina', code: 'sk' },
  { name: 'Magyar', code: 'hu' },
  { name: 'Română', code: 'ro' },
  { name: 'Български', code: 'bg' },
  { name: 'Hrvatski', code: 'hr' },
  { name: 'Српски', code: 'sr' },
  { name: 'Slovenščina', code: 'sl' },
  { name: 'Türkçe', code: 'tr' },
  { name: 'Íslenska', code: 'is' },
  { name: 'Eesti', code: 'et' },
  { name: 'Latviešu', code: 'lv' },
  { name: 'Lietuvių', code: 'lt' },
  { name: 'Gaeilge', code: 'ga' },
  { name: '简体中文', code: 'zh-CN' },
  { name: '繁體中文', code: 'zh-TW' },
  { name: '한국어', code: 'ko' },
  { name: 'हिन्दी', code: 'hi' },
  { name: 'বাংলা', code: 'bn' },
  { name: 'اردو', code: 'ur', dir: 'rtl' },
  { name: 'العربية', code: 'ar', dir: 'rtl' },
  { name: 'ไทย', code: 'th' },
  { name: 'Tiếng Việt', code: 'vi' },
  { name: 'Bahasa Indonesia', code: 'id' },
  { name: 'Bahasa Melayu', code: 'ms' },
  { name: 'Filipino', code: 'fil' },
  { name: 'தமிழ்', code: 'ta' },
  { name: 'తెలుగు', code: 'te' },
  { name: 'मराठी', code: 'mr' },
  { name: 'فارسی', code: 'fa', dir: 'rtl' },
  { name: 'עברית', code: 'he', dir: 'rtl' },
  { name: 'Kiswahili', code: 'sw' },
  { name: 'Afrikaans', code: 'af' },
  { name: 'አማርኛ', code: 'am' },
  { name: 'नेपाली', code: 'ne' },
  { name: 'ਪੰਜਾਬੀ', code: 'pa' },
  { name: 'ગુજરાતી', code: 'gu' },
  { name: 'ಕನ್ನಡ', code: 'kn' },
  { name: 'မြန်မာ', code: 'my' },
  { name: 'ខ្មែរ', code: 'km' },
  { name: 'ລາວ', code: 'lo' },
  { name: 'Монгол', code: 'mn' },
  { name: 'Қазақша', code: 'kk' },
  { name: 'Oʻzbek', code: 'uz' },
];

// Keep this export so existing components using LANGS continue working.
export const LANGS = LANGUAGES.map((language) => language.name);

const CODES = LANGUAGES.map((language) => language.code);

// Existing translations:
// English | Spanish | French | German | Japanese
const ROWS = `
Download|Descargar|Télécharger|Herunterladen|ダウンロード
Store|Tienda|Boutique|Store|ストア
Discover|Descubrir|Découvrir|Entdecken|見つける
Sign in|Iniciar sesión|Se connecter|Anmelden|ログイン
Sign Out|Cerrar sesión|Se déconnecter|Abmelden|ログアウト
Account|Cuenta|Compte|Konto|アカウント
Language|Idioma|Langue|Sprache|言語
Store coming soon|Tienda próximamente|Boutique bientôt disponible|Shop kommt bald|ストアは近日公開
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
We sent a 6-digit code to {email}.|Enviamos un código de 6 dígitos a {email}.|Nous avons envoyé un code à 6 chiffres à {email}.|Wir haben einen 6-stelligen Code an {email} gesendet.|{email}に6桁のコードを送信しました。
If an account exists for {email}, we sent a 6-digit code to it.|Si existe una cuenta para {email}, le enviamos un código de 6 dígitos.|Si un compte existe pour {email}, un code à 6 chiffres lui a été envoyé.|Falls ein Konto für {email} existiert, wurde ein 6-stelliger Code gesendet.|{email}のアカウントがある場合、6桁のコードを送信しました。
Email verified. You can now sign in.|Correo verificado. Ya puedes iniciar sesión.|E-mail vérifié. Vous pouvez vous connecter.|E-Mail bestätigt. Du kannst dich anmelden.|確認できました。ログインできます。
Password updated. Sign in with your new password.|Contraseña actualizada. Inicia sesión con ella.|Mot de passe mis à jour. Connectez-vous.|Passwort aktualisiert. Melde dich damit an.|パスワードを更新しました。ログインしてください。
Something went wrong. Please try again.|Algo salió mal. Inténtalo de nuevo.|Une erreur s’est produite. Réessayez.|Etwas ist schiefgelaufen. Versuche es erneut.|問題が発生しました。もう一度お試しください。
Website accounts are not available yet.|Las cuentas web aún no están disponibles.|Les comptes web ne sont pas encore disponibles.|Website-Konten sind noch nicht verfügbar.|ウェブのアカウントはまだ利用できません。
Use 3 to 20 letters, numbers, underscores or single spaces.|Usa de 3 a 20 letras, números, guiones bajos o espacios simples.|Utilisez 3 à 20 lettres, chiffres, tirets bas ou espaces simples.|Nutze 3–20 Buchstaben, Zahlen, Unterstriche oder einzelne Leerzeichen.|3〜20文字の英数字、_、半角スペース（連続不可）を使ってください。
Use at least 10 characters.|Usa al menos 10 caracteres.|Utilisez au moins 10 caractères.|Mindestens 10 Zeichen.|10文字以上で入力してください。
Use 128 characters or fewer.|Usa 128 caracteres como máximo.|128 caractères maximum.|Höchstens 128 Zeichen.|128文字以内で入力してください。
Enter your email address.|Escribe tu correo.|Saisissez votre adresse e-mail.|Gib deine E-Mail-Adresse ein.|メールアドレスを入力してください。
Incorrect email or password.|Correo o contraseña incorrectos.|E-mail ou mot de passe incorrect.|E-Mail oder Passwort falsch.|メールアドレスかパスワードが違います。
Your email is not verified yet. We sent you a new code.|Tu correo no está verificado. Te enviamos un código nuevo.|E-mail non vérifié. Nous vous avons envoyé un nouveau code.|E-Mail noch nicht bestätigt. Neuer Code gesendet.|メール未確認です。新しいコードを送信しました。
An account with that email already exists.|Ya existe una cuenta con ese correo.|Un compte existe déjà avec cet e-mail.|Für diese E-Mail gibt es schon ein Konto.|このメールアドレスは登録済みです。
That username is taken.|Ese nombre de usuario ya existe.|Ce nom d’utilisateur est déjà pris.|Benutzername bereits vergeben.|そのユーザー名は使われています。
That code is incorrect or has expired.|El código es incorrecto o ha caducado.|Code incorrect ou expiré.|Code falsch oder abgelaufen.|コードが違うか、期限切れです。
Too many attempts. Please wait and try again.|Demasiados intentos. Espera un momento.|Trop de tentatives. Patientez.|Zu viele Versuche. Bitte warten.|試行回数が多すぎます。しばらくお待ちください。
`
  .trim()
  .split('\n')
  .map((row) => row.split('|'));

// Translation columns in ROWS are indexed by these language codes.
const TRANSLATED_CODES = ['en', 'es', 'fr', 'de', 'ja'];

const translations = new Map<string, string[]>(
  ROWS.map((row) => [row[0], row]),
);

type LanguageContext = {
  lang: number;
  setLang: (index: number) => void;
  t: (text: string) => string;
};

const Ctx = createContext<LanguageContext>({
  lang: 0,
  setLang: () => {},
  t: (text) => text,
});

export const useT = () => useContext(Ctx);

function getSystemLanguageIndex(): number {
  if (typeof navigator === 'undefined') return 0;

  const browserLanguages = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];

  for (const browserLanguage of browserLanguages) {
    const normalized = browserLanguage.toLowerCase();

    // Handle Chinese variants separately.
    if (normalized.startsWith('zh-tw') || normalized.startsWith('zh-hk')) {
      return CODES.indexOf('zh-TW');
    }

    if (normalized.startsWith('zh')) {
      return CODES.indexOf('zh-CN');
    }

    const exactIndex = CODES.findIndex(
      (code) => code.toLowerCase() === normalized,
    );

    if (exactIndex !== -1) return exactIndex;

    const baseCode = normalized.split('-')[0];
    const baseIndex = CODES.findIndex(
      (code) => code.toLowerCase() === baseCode,
    );

    if (baseIndex !== -1) return baseIndex;
  }

  return 0;
}

export function LanguageProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [lang, set] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let initialIndex = 0;

    try {
      const savedCode = localStorage.getItem('lang');

      if (savedCode) {
        const savedIndex = CODES.indexOf(savedCode);

        if (savedIndex !== -1) {
          initialIndex = savedIndex;
        } else {
          initialIndex = getSystemLanguageIndex();
        }
      } else {
        initialIndex = getSystemLanguageIndex();
      }
    } catch {
      initialIndex = getSystemLanguageIndex();
    }

    set(initialIndex);
    setLoaded(true);
  }, []);

  useEffect(() => {
    const selectedLanguage = LANGUAGES[lang] ?? LANGUAGES[0];

    document.documentElement.lang = selectedLanguage.code;
    document.documentElement.dir = selectedLanguage.dir ?? 'ltr';
  }, [lang]);

  const setLang = (index: number) => {
    if (!Number.isInteger(index) || index < 0 || index >= LANGUAGES.length) {
      return;
    }

    set(index);

    try {
      localStorage.setItem('lang', CODES[index]);
    } catch {
      // Language selection still works if localStorage is unavailable.
    }
  };

  const t = (text: string): string => {
    const row = translations.get(text);

    if (!row) return text;

    const selectedCode = CODES[lang] ?? 'en';
    const columnIndex = TRANSLATED_CODES.indexOf(selectedCode);

    if (columnIndex === -1) return row[0] || text;

    return row[columnIndex] || row[0] || text;
  };

  return (
    <Ctx.Provider value={{ lang, setLang, t }}>
      {children}
    </Ctx.Provider>
  );
}
