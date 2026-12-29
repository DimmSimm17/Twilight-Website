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

export const LANGS = LANGUAGES.map((language) => language.name);

const CODES = LANGUAGES.map((language) => language.code);

const ROWS = `
Download|Descargar|Télécharger|Herunterladen|ダウンロード
Store|Tienda|Boutique|Store|ストア
Sign in|Iniciar sesión|Se connecter|Anmelden|ログイン
Sign Out|Cerrar sesión|Se déconnecter|Abmelden|ログアウト
Account|Cuenta|Compte|Konto|アカウント
Language|Idioma|Langue|Sprache|言語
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
Support|Ayuda|Assistance|Hilfe|サポート
Coming soon|Próximamente|Bientôt disponible|Demnächst|近日公開
Game|Juego|Jeu|Spiel|ゲーム
App|Aplicación|Application|App|アプリ
Free|Gratis|Gratuit|Kostenlos|無料
The download isn’t ready yet. Check back soon.|La descarga aún no está lista. Vuelve pronto.|Le téléchargement n’est pas encore prêt. Revenez bientôt.|Der Download ist noch nicht bereit. Schau bald wieder vorbei.|ダウンロードは準備中です。またご確認ください。
Your library, your friends and your profile in one place.|Tu biblioteca, tus amigos y tu perfil en un solo lugar.|Votre bibliothèque, vos amis et votre profil au même endroit.|Bibliothek, Freunde und Profil an einem Ort.|ライブラリ、フレンド、プロフィールをひとつに。
The launcher is where you open your Twilight games. Sign in with the same account you use on this website.|Desde el launcher abres tus juegos de Twilight. Inicia sesión con la misma cuenta que usas en esta web.|C’est dans le launcher que vous ouvrez vos jeux Twilight. Connectez-vous avec le même compte que sur ce site.|Im Launcher startest du deine Twilight-Spiele. Melde dich mit demselben Konto wie auf dieser Website an.|Twilightのゲームはランチャーから起動します。このサイトと同じアカウントでログインしてください。
Every game you own or have been invited to|Todos los juegos que tienes o a los que te han invitado|Tous les jeux que vous possédez ou auxquels vous êtes invité|Alle Spiele, die du besitzt oder zu denen du eingeladen wurdest|所有中のゲームと招待されたゲームをすべて表示
Add friends by username and see your requests|Añade amigos por nombre de usuario y consulta tus solicitudes|Ajoutez des amis par nom d’utilisateur et consultez vos demandes|Freunde per Benutzername hinzufügen und Anfragen sehen|ユーザー名でフレンドを追加し、申請を確認
One username and picture for your whole account|Un nombre de usuario y una imagen para toda tu cuenta|Un nom d’utilisateur et une image pour tout votre compte|Ein Benutzername und ein Bild für dein ganzes Konto|アカウント共通のユーザー名と画像
Answers to common questions about your Twilight account.|Respuestas a preguntas frecuentes sobre tu cuenta de Twilight.|Réponses aux questions fréquentes sur votre compte Twilight.|Antworten auf häufige Fragen zu deinem Twilight-Konto.|Twilightアカウントに関するよくある質問です。
I didn’t get my verification code|No he recibido el código de verificación|Je n’ai pas reçu mon code de vérification|Ich habe keinen Bestätigungscode bekommen|確認コードが届きません
Check your spam folder first. If it isn’t there, choose Resend code.|Mira primero en la carpeta de spam. Si no está, elige Reenviar código.|Vérifiez d’abord vos spams. S’il n’y est pas, choisissez Renvoyer le code.|Sieh zuerst im Spam-Ordner nach. Ist er nicht da, wähle Code erneut senden.|まず迷惑メールをご確認ください。見つからない場合は「コードを再送信」を選んでください。
I forgot my password|He olvidado mi contraseña|J’ai oublié mon mot de passe|Ich habe mein Passwort vergessen|パスワードを忘れました
Go to Sign in, enter your email and choose “Forgot password?”. We’ll email you a 6-digit code to set a new one.|Ve a Iniciar sesión, escribe tu correo y elige «¿Olvidaste tu contraseña?». Te enviaremos un código de 6 dígitos para crear una nueva.|Allez sur Se connecter, saisissez votre e-mail et choisissez « Mot de passe oublié ? ». Nous vous enverrons un code à 6 chiffres pour en créer un nouveau.|Gehe zu Anmelden, gib deine E-Mail ein und wähle „Passwort vergessen?“. Wir senden dir einen 6-stelligen Code für ein neues Passwort.|ログイン画面でメールアドレスを入力し、「パスワードをお忘れですか？」を選んでください。再設定用の6桁のコードを送信します。
How do I change my username?|¿Cómo cambio mi nombre de usuario?|Comment changer mon nom d’utilisateur ?|Wie ändere ich meinen Benutzernamen?|ユーザー名を変更するには？
Open your account settings. You can change it once every 2 weeks.|Abre los ajustes de tu cuenta. Puedes cambiarlo una vez cada 2 semanas.|Ouvrez les paramètres de votre compte. Vous pouvez le changer une fois toutes les 2 semaines.|Öffne deine Kontoeinstellungen. Du kannst ihn alle 2 Wochen einmal ändern.|アカウント設定を開いてください。変更は2週間に1回できます。
How do I change my email address?|¿Cómo cambio mi correo electrónico?|Comment changer mon adresse e-mail ?|Wie ändere ich meine E-Mail-Adresse?|メールアドレスを変更するには？
Open your account settings and confirm with your password. You can change it once every 90 days.|Abre los ajustes de tu cuenta y confirma con tu contraseña. Puedes cambiarlo una vez cada 90 días.|Ouvrez les paramètres de votre compte et confirmez avec votre mot de passe. Vous pouvez la changer une fois tous les 90 jours.|Öffne deine Kontoeinstellungen und bestätige mit deinem Passwort. Du kannst sie alle 90 Tage einmal ändern.|アカウント設定を開き、パスワードで確認してください。変更は90日に1回できます。
How do I delete my account?|¿Cómo elimino mi cuenta?|Comment supprimer mon compte ?|Wie lösche ich mein Konto?|アカウントを削除するには？
Open your account settings and choose Delete account. It happens straight away and can’t be undone.|Abre los ajustes de tu cuenta y elige Eliminar cuenta. Se elimina al momento y no se puede deshacer.|Ouvrez les paramètres de votre compte et choisissez Supprimer le compte. La suppression est immédiate et définitive.|Öffne deine Kontoeinstellungen und wähle Konto löschen. Das geschieht sofort und kann nicht rückgängig gemacht werden.|アカウント設定で「アカウントを削除」を選んでください。すぐに削除され、元に戻せません。
Still stuck?|¿Sigues con problemas?|Toujours bloqué ?|Kommst du nicht weiter?|解決しませんか？
We couldn’t find that page|No encontramos esa página|Cette page est introuvable|Diese Seite gibt es nicht|ページが見つかりません
The link may be old or typed wrong.|Puede que el enlace sea antiguo o esté mal escrito.|Le lien est peut-être ancien ou mal saisi.|Der Link ist vielleicht veraltet oder falsch geschrieben.|リンクが古いか、入力が間違っている可能性があります。
Go to the store|Ir a la tienda|Aller à la boutique|Zum Store|ストアへ
Launcher|Launcher|Launcher|Launcher|ランチャー
Store coming soon|Tienda próximamente|Boutique bientôt disponible|Shop kommt bald|ストアは近日公開
We’re getting everything ready. Check back soon.|Lo estamos preparando todo. Vuelve pronto.|Nous préparons tout. Revenez bientôt.|Wir bereiten alles vor. Schau bald wieder vorbei.|準備中です。またすぐにご確認ください。
News|Noticias|Actualités|News|ニュース
No news yet. Check back soon.|Todavía no hay noticias. Vuelve pronto.|Pas encore d’actualités. Revenez bientôt.|Noch keine News. Schau bald wieder vorbei.|まだニュースはありません。またご確認ください。
Our website has a new look|Nuestra web tiene un nuevo aspecto|Notre site fait peau neuve|Unsere Website hat einen neuen Look|サイトのデザインを新しくしました
You can now upload a profile picture, read our news here and find help on the Support page.|Ya puedes subir una foto de perfil, leer nuestras noticias aquí y encontrar ayuda en la página de Ayuda.|Vous pouvez désormais ajouter une photo de profil, lire nos actualités ici et trouver de l’aide sur la page Assistance.|Du kannst jetzt ein Profilbild hochladen, hier unsere News lesen und auf der Hilfe-Seite Antworten finden.|プロフィール画像の設定、ニュースの閲覧、サポートページの利用ができるようになりました。
The store is still coming soon. We’ll post here when it opens.|La tienda llegará próximamente. Lo anunciaremos aquí cuando abra.|La boutique arrive bientôt. Nous l’annoncerons ici à son ouverture.|Der Store kommt bald. Wir geben hier Bescheid, wenn er öffnet.|ストアは近日公開です。オープン時にここでお知らせします。
Show password|Mostrar contraseña|Afficher le mot de passe|Passwort anzeigen|パスワードを表示
Hide password|Ocultar contraseña|Masquer le mot de passe|Passwort verbergen|パスワードを隠す
Resend code|Reenviar código|Renvoyer le code|Code erneut senden|コードを再送信
Resend code in {n}s|Reenviar código en {n} s|Renvoyer le code dans {n} s|Code erneut senden in {n} s|{n}秒後に再送信できます
We sent a new code to {email}.|Enviamos un código nuevo a {email}.|Nous avons envoyé un nouveau code à {email}.|Wir haben einen neuen Code an {email} gesendet.|{email}に新しいコードを送信しました。
Settings|Ajustes|Paramètres|Einstellungen|設定
Password and Security|Contraseña y seguridad|Mot de passe et sécurité|Passwort und Sicherheit|パスワードとセキュリティ
Loading…|Cargando…|Chargement…|Wird geladen…|読み込み中…
Sign in to see your account.|Inicia sesión para ver tu cuenta.|Connectez-vous pour voir votre compte.|Melde dich an, um dein Konto zu sehen.|アカウントを表示するにはログインしてください。
Type DELETE to confirm.|Escribe DELETE para confirmar.|Saisissez DELETE pour confirmer.|Gib zur Bestätigung DELETE ein.|確認のためDELETEと入力してください。
Saved.|Guardado.|Enregistré.|Gespeichert.|保存しました。
Profile picture|Foto de perfil|Photo de profil|Profilbild|プロフィール画像
Upload picture|Subir foto|Ajouter une photo|Bild hochladen|画像をアップロード
Change picture|Cambiar foto|Changer la photo|Bild ändern|画像を変更
Remove picture|Quitar foto|Supprimer la photo|Bild entfernen|画像を削除
Shown on the website and in the launcher. Pictures are cropped to a square.|Se muestra en la web y en el launcher. Las fotos se recortan en forma cuadrada.|Visible sur le site et dans le launcher. Les photos sont recadrées au format carré.|Wird auf der Website und im Launcher angezeigt. Bilder werden quadratisch zugeschnitten.|サイトとランチャーに表示されます。画像は正方形に切り抜かれます。
That picture can’t be used.|No se puede usar esa foto.|Cette photo ne peut pas être utilisée.|Dieses Bild kann nicht verwendet werden.|この画像は使用できません。
Account information|Información de la cuenta|Informations du compte|Kontoinformationen|アカウント情報
Display name|Nombre visible|Nom affiché|Anzeigename|表示名
Email address|Correo electrónico|Adresse e-mail|E-Mail-Adresse|メールアドレス
Edit|Editar|Modifier|Bearbeiten|編集
Edit display name|Editar nombre visible|Modifier le nom affiché|Anzeigenamen bearbeiten|表示名を編集
Edit email address|Editar correo electrónico|Modifier l’adresse e-mail|E-Mail-Adresse bearbeiten|メールアドレスを編集
You can change this again on {date}.|Podrás volver a cambiarlo el {date}.|Vous pourrez le modifier à nouveau le {date}.|Du kannst dies am {date} wieder ändern.|次に変更できる日：{date}
Delete account|Eliminar cuenta|Supprimer le compte|Konto löschen|アカウントを削除
This permanently deletes your account straight away. It can’t be undone.|Tu cuenta se eliminará para siempre al momento. No se puede deshacer.|Votre compte sera supprimé immédiatement et définitivement. Cette action est irréversible.|Dein Konto wird sofort und endgültig gelöscht. Das kann nicht rückgängig gemacht werden.|アカウントはすぐに完全に削除されます。元に戻すことはできません。
Current password|Contraseña actual|Mot de passe actuel|Aktuelles Passwort|現在のパスワード
Type DELETE|Escribe DELETE|Saisissez DELETE|DELETE eingeben|DELETEと入力
Change password|Cambiar contraseña|Changer le mot de passe|Passwort ändern|パスワードを変更
This signs you out on your other devices.|Se cerrará la sesión en tus otros dispositivos.|Vous serez déconnecté de vos autres appareils.|Du wirst auf deinen anderen Geräten abgemeldet.|他の端末からログアウトされます。
Two-factor: Email codes|Dos factores: códigos por correo|Double authentification : codes par e-mail|Zwei-Faktor: E-Mail-Codes|2段階認証：メールコード
Two-factor: Authenticator app|Dos factores: app de autenticación|Double authentification : application|Zwei-Faktor: Authenticator-App|2段階認証：認証アプリ
Two-factor: SMS codes|Dos factores: códigos por SMS|Double authentification : codes par SMS|Zwei-Faktor: SMS-Codes|2段階認証：SMSコード
Update your display name|Actualiza tu nombre visible|Modifier votre nom affiché|Anzeigenamen aktualisieren|表示名を更新
After this change, you can’t change it again for 2 weeks.|Después de este cambio, no podrás volver a cambiarlo durante 2 semanas.|Après cette modification, vous ne pourrez plus le changer pendant 2 semaines.|Nach dieser Änderung kannst du ihn 2 Wochen lang nicht mehr ändern.|変更後は2週間、再変更できません。
Don’t use your real name, address or phone number.|No uses tu nombre real, dirección ni número de teléfono.|N’utilisez pas votre vrai nom, votre adresse ni votre numéro de téléphone.|Verwende nicht deinen echten Namen, deine Adresse oder Telefonnummer.|本名、住所、電話番号は使わないでください。
Current display name:|Nombre visible actual:|Nom affiché actuel :|Aktueller Anzeigename:|現在の表示名：
New display name|Nuevo nombre visible|Nouveau nom affiché|Neuer Anzeigename|新しい表示名
I understand I can’t change my name again for 2 weeks.|Entiendo que no podré volver a cambiar mi nombre durante 2 semanas.|Je comprends que je ne pourrai plus changer mon nom pendant 2 semaines.|Mir ist klar, dass ich meinen Namen 2 Wochen lang nicht mehr ändern kann.|2週間は名前を再変更できないことを理解しました。
Add your new email address|Añade tu nuevo correo electrónico|Ajoutez votre nouvelle adresse e-mail|Neue E-Mail-Adresse hinzufügen|新しいメールアドレスを追加
After this change, you can’t change your email again for 90 days.|Después de este cambio, no podrás volver a cambiar tu correo durante 90 días.|Après cette modification, vous ne pourrez plus changer votre e-mail pendant 90 jours.|Nach dieser Änderung kannst du deine E-Mail 90 Tage lang nicht mehr ändern.|変更後は90日間、メールアドレスを再変更できません。
New email address|Nuevo correo electrónico|Nouvelle adresse e-mail|Neue E-Mail-Adresse|新しいメールアドレス
Enter your code|Escribe tu código|Saisissez votre code|Code eingeben|コードを入力
Cancel|Cancelar|Annuler|Abbrechen|キャンセル
Please sign in again.|Vuelve a iniciar sesión.|Veuillez vous reconnecter.|Bitte melde dich erneut an.|もう一度ログインしてください。
Your session has expired. Please sign in again.|Tu sesión ha caducado. Vuelve a iniciar sesión.|Votre session a expiré. Veuillez vous reconnecter.|Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.|セッションの有効期限が切れました。もう一度ログインしてください。
Your current password is incorrect.|Tu contraseña actual es incorrecta.|Votre mot de passe actuel est incorrect.|Dein aktuelles Passwort ist falsch.|現在のパスワードが違います。
You can only change your name every 2 weeks.|Solo puedes cambiar tu nombre cada 2 semanas.|Vous ne pouvez changer votre nom que toutes les 2 semaines.|Du kannst deinen Namen nur alle 2 Wochen ändern.|名前の変更は2週間に1回までです。
You can only change your email every 90 days.|Solo puedes cambiar tu correo cada 90 días.|Vous ne pouvez changer votre e-mail que tous les 90 jours.|Du kannst deine E-Mail nur alle 90 Tage ändern.|メールアドレスの変更は90日に1回までです。
Something went wrong.|Algo salió mal.|Une erreur s’est produite.|Etwas ist schiefgelaufen.|問題が発生しました。
Choose a different password, then request a new code.|Elige otra contraseña y pide un código nuevo.|Choisissez un autre mot de passe, puis demandez un nouveau code.|Wähle ein anderes Passwort und fordere einen neuen Code an.|別のパスワードを選び、新しいコードをリクエストしてください。
Twilight account servers are not available yet.|Los servidores de cuentas de Twilight aún no están disponibles.|Les serveurs de comptes Twilight ne sont pas encore disponibles.|Die Twilight-Kontoserver sind noch nicht verfügbar.|Twilightのアカウントサーバーはまだ利用できません。
Twilight servers are having trouble. Please try again soon.|Los servidores de Twilight tienen problemas. Inténtalo de nuevo pronto.|Les serveurs Twilight rencontrent un problème. Réessayez bientôt.|Die Twilight-Server haben gerade Probleme. Versuche es bald erneut.|Twilightのサーバーで問題が発生しています。しばらくしてからお試しください。
That password is too easy to guess. Please choose a different one.|Esa contraseña es muy fácil de adivinar. Elige otra.|Ce mot de passe est trop facile à deviner. Choisissez-en un autre.|Dieses Passwort ist zu leicht zu erraten. Wähle ein anderes.|推測されやすいパスワードです。別のものを選んでください。
That email address cannot be used. Try another one.|No se puede usar ese correo. Prueba con otro.|Cette adresse e-mail ne peut pas être utilisée. Essayez-en une autre.|Diese E-Mail-Adresse kann nicht verwendet werden. Versuche eine andere.|このメールアドレスは使用できません。別のものをお試しください。
We cannot send email to that address yet. Try another one.|Aún no podemos enviar correos a esa dirección. Prueba con otra.|Nous ne pouvons pas encore envoyer d’e-mails à cette adresse. Essayez-en une autre.|An diese Adresse können wir noch keine E-Mails senden. Versuche eine andere.|このアドレスにはまだメールを送信できません。別のものをお試しください。
Creating accounts is switched off right now. Please try again later.|La creación de cuentas está desactivada ahora mismo. Inténtalo más tarde.|La création de comptes est désactivée pour le moment. Réessayez plus tard.|Die Kontoerstellung ist derzeit deaktiviert. Versuche es später erneut.|現在、アカウントの作成を停止しています。後でもう一度お試しください。
Some of the details are not valid. Please check them.|Algunos datos no son válidos. Revísalos.|Certaines informations ne sont pas valides. Vérifiez-les.|Einige Angaben sind ungültig. Bitte prüfe sie.|入力内容に誤りがあります。ご確認ください。
Account servers are not set up correctly yet. Please try again later.|Los servidores de cuentas aún no están bien configurados. Inténtalo más tarde.|Les serveurs de comptes ne sont pas encore bien configurés. Réessayez plus tard.|Die Kontoserver sind noch nicht richtig eingerichtet. Versuche es später erneut.|アカウントサーバーの設定が完了していません。後でもう一度お試しください。
Privacy policy|Política de privacidad|Politique de confidentialité|Datenschutzerklärung|プライバシーポリシー
Terms of use|Términos de uso|Conditions d’utilisation|Nutzungsbedingungen|利用規約
Last updated:|Última actualización:|Dernière mise à jour :|Zuletzt aktualisiert:|最終更新日：
By creating an account, you agree to our terms. Our privacy policy explains how we use your information.|Al crear una cuenta, aceptas nuestros términos. Nuestra política de privacidad explica cómo usamos tu información.|En créant un compte, vous acceptez nos conditions. Notre politique de confidentialité explique comment nous utilisons vos informations.|Mit dem Erstellen eines Kontos stimmst du unseren Bedingungen zu. In der Datenschutzerklärung steht, wie wir deine Daten verwenden.|アカウントを作成すると、利用規約に同意したことになります。情報の取り扱いはプライバシーポリシーをご覧ください。
Signed-in devices|Dispositivos con sesión iniciada|Appareils connectés|Angemeldete Geräte|ログイン中の端末
Lost a device, or used a shared computer? Sign out everywhere except here. It can take up to an hour to finish.|¿Perdiste un dispositivo o usaste un ordenador compartido? Cierra la sesión en todas partes menos aquí. Puede tardar hasta una hora.|Un appareil perdu ou un ordinateur partagé ? Déconnectez-vous partout sauf ici. Cela peut prendre jusqu’à une heure.|Gerät verloren oder gemeinsamen Computer genutzt? Melde dich überall außer hier ab. Das kann bis zu einer Stunde dauern.|端末の紛失や共有パソコンの利用時に、この端末以外からログアウトできます。完了まで最大1時間かかることがあります。
Sign out other devices|Cerrar sesión en otros dispositivos|Déconnecter les autres appareils|Andere Geräte abmelden|他の端末からログアウト
Your other devices have been signed out.|Se ha cerrado la sesión en tus otros dispositivos.|Vos autres appareils ont été déconnectés.|Deine anderen Geräte wurden abgemeldet.|他の端末からログアウトしました。
Enter your authenticator code|Escribe el código de tu app|Saisissez le code de votre application|Authenticator-Code eingeben|認証アプリのコードを入力
Open your authenticator app and type in the code for Twilight Games.|Abre tu app de autenticación y escribe el código de Twilight Games.|Ouvrez votre application d’authentification et saisissez le code de Twilight Games.|Öffne deine Authenticator-App und gib den Code für Twilight Games ein.|認証アプリを開き、Twilight Gamesのコードを入力してください。
6-digit code from your app|Código de 6 dígitos de tu app|Code à 6 chiffres de votre application|6-stelliger Code aus deiner App|アプリの6桁のコード
Authenticator code (only if you use one)|Código de tu app (solo si usas una)|Code de l’application (si vous en utilisez une)|Authenticator-Code (nur falls du einen nutzt)|認証アプリのコード（利用中の場合のみ）
Your authenticator code was missing or wrong. Request a new email code and try again.|El código de tu app falta o es incorrecto. Pide un nuevo código por correo e inténtalo de nuevo.|Le code de votre application est manquant ou incorrect. Demandez un nouveau code par e-mail et réessayez.|Dein Authenticator-Code fehlte oder war falsch. Fordere einen neuen E-Mail-Code an und versuche es erneut.|認証アプリのコードがないか、間違っています。新しいメールコードをリクエストして、もう一度お試しください。
Sign out, then sign in again with the code from your authenticator app.|Cierra sesión y vuelve a entrar con el código de tu app de autenticación.|Déconnectez-vous, puis reconnectez-vous avec le code de votre application d’authentification.|Melde dich ab und mit dem Code aus deiner Authenticator-App wieder an.|一度ログアウトし、認証アプリのコードを使ってログインし直してください。
Your authenticator app is already on.|Tu app de autenticación ya está activada.|Votre application d’authentification est déjà activée.|Deine Authenticator-App ist bereits aktiviert.|認証アプリはすでに有効です。
Authenticator app turned on.|App de autenticación activada.|Application d’authentification activée.|Authenticator-App aktiviert.|認証アプリを有効にしました。
Authenticator app turned off.|App de autenticación desactivada.|Application d’authentification désactivée.|Authenticator-App deaktiviert.|認証アプリを無効にしました。
On. You need a code from your app to sign in on this website.|Activada. Necesitas un código de tu app para iniciar sesión en esta web.|Activée. Un code de votre application est requis pour vous connecter à ce site.|Aktiviert. Zum Anmelden auf dieser Website brauchst du einen Code aus deiner App.|有効です。このサイトへのログインにはアプリのコードが必要です。
Use a code from an app like Google Authenticator when you sign in on this website.|Usa un código de una app como Google Authenticator al iniciar sesión en esta web.|Utilisez un code d’une application comme Google Authenticator pour vous connecter à ce site.|Nutze beim Anmelden auf dieser Website einen Code aus einer App wie Google Authenticator.|このサイトへのログイン時に、Google Authenticatorなどのアプリのコードを使用します。
Scan this with your authenticator app, or type in the key.|Escanéalo con tu app de autenticación o escribe la clave.|Scannez ce code avec votre application ou saisissez la clé.|Scanne dies mit deiner Authenticator-App oder gib den Schlüssel ein.|認証アプリで読み取るか、キーを入力してください。
QR code|Código QR|QR code|QR-Code|QRコード
Turn on|Activar|Activer|Aktivieren|有効にする
Turn off|Desactivar|Désactiver|Deaktivieren|無効にする
Set up|Configurar|Configurer|Einrichten|設定する
Report a player|Denunciar a un jugador|Signaler un joueur|Spieler melden|プレイヤーを報告
Tell us if someone is breaking the rules. We don’t tell them who reported them.|Avísanos si alguien incumple las normas. No le diremos quién lo ha denunciado.|Dites-nous si quelqu’un enfreint les règles. Nous ne lui dirons pas qui l’a signalé.|Sag uns, wenn jemand gegen die Regeln verstößt. Wir verraten nicht, wer die Meldung gemacht hat.|ルールに違反している人がいたらお知らせください。報告者が相手に伝わることはありません。
If someone is in danger, contact your local emergency services first.|Si alguien está en peligro, llama primero a los servicios de emergencia.|Si quelqu’un est en danger, contactez d’abord les services d’urgence.|Wenn jemand in Gefahr ist, wende dich zuerst an den Notruf.|誰かに危険が迫っている場合は、まず地域の緊急通報先に連絡してください。
Sign in to report a player.|Inicia sesión para denunciar a un jugador.|Connectez-vous pour signaler un joueur.|Melde dich an, um einen Spieler zu melden.|プレイヤーを報告するにはログインしてください。
Thanks, your report has been sent. We’ll look into it.|Gracias, hemos recibido tu denuncia. La revisaremos.|Merci, votre signalement a été envoyé. Nous allons l’examiner.|Danke, deine Meldung wurde gesendet. Wir sehen sie uns an.|報告を送信しました。内容を確認します。
Report someone else|Denunciar a otra persona|Signaler quelqu’un d’autre|Jemand anderen melden|別の人を報告
Their username|Su nombre de usuario|Son nom d’utilisateur|Benutzername der Person|相手のユーザー名
What’s wrong?|¿Qué ocurre?|Quel est le problème ?|Was ist das Problem?|報告の理由
Choose a reason|Elige un motivo|Choisissez un motif|Grund wählen|理由を選択
Choose a reason.|Elige un motivo.|Choisissez un motif.|Wähle einen Grund.|理由を選択してください。
What happened? (optional)|¿Qué ha pasado? (opcional)|Que s’est-il passé ? (facultatif)|Was ist passiert? (optional)|何がありましたか？（任意）
Send report|Enviar denuncia|Envoyer le signalement|Meldung senden|報告を送信
Offensive username|Nombre de usuario ofensivo|Nom d’utilisateur offensant|Beleidigender Benutzername|不適切なユーザー名
Offensive profile picture|Foto de perfil ofensiva|Photo de profil offensante|Beleidigendes Profilbild|不適切なプロフィール画像
Cheating|Trampas|Triche|Schummeln|チート行為
Bullying or threats|Acoso o amenazas|Harcèlement ou menaces|Mobbing oder Drohungen|いじめや脅迫
Pretending to be someone else|Se hace pasar por otra persona|Usurpation d’identité|Gibt sich als jemand anderes aus|なりすまし
Something else|Otra cosa|Autre chose|Etwas anderes|その他
Send us a message|Envíanos un mensaje|Envoyez-nous un message|Schreib uns eine Nachricht|メッセージを送る
Is another player breaking the rules?|¿Otro jugador incumple las normas?|Un autre joueur enfreint les règles ?|Verstößt ein anderer Spieler gegen die Regeln?|ルール違反のプレイヤーがいますか？
Thanks, we’ve got your message. We’ll reply by email.|Gracias, hemos recibido tu mensaje. Te responderemos por correo.|Merci, nous avons bien reçu votre message. Nous vous répondrons par e-mail.|Danke, deine Nachricht ist angekommen. Wir antworten per E-Mail.|メッセージを受け取りました。メールで返信します。
Send another message|Enviar otro mensaje|Envoyer un autre message|Weitere Nachricht senden|別のメッセージを送る
We’ll reply to {email}.|Responderemos a {email}.|Nous répondrons à {email}.|Wir antworten an {email}.|{email}に返信します。
What’s it about?|¿De qué se trata?|De quoi s’agit-il ?|Worum geht es?|お問い合わせの種類
Choose a topic|Elige un tema|Choisissez un sujet|Thema wählen|種類を選択
Choose a topic.|Elige un tema.|Choisissez un sujet.|Wähle ein Thema.|種類を選択してください。
My account|Mi cuenta|Mon compte|Mein Konto|アカウント
The launcher|El launcher|Le launcher|Der Launcher|ランチャー
A game|Un juego|Un jeu|Ein Spiel|ゲーム
Privacy or my information|Privacidad o mis datos|Confidentialité ou mes données|Datenschutz oder meine Daten|プライバシーや個人情報
Your message|Tu mensaje|Votre message|Deine Nachricht|メッセージ
Don’t include your password. We’ll never ask for it.|No incluyas tu contraseña. Nunca te la pediremos.|N’indiquez pas votre mot de passe. Nous ne vous le demanderons jamais.|Gib dein Passwort nicht an. Wir fragen nie danach.|パスワードは書かないでください。お尋ねすることはありません。
Send message|Enviar mensaje|Envoyer le message|Nachricht senden|送信
Wait for the bot check to finish, then try again.|Espera a que termine la comprobación antibots e inténtalo de nuevo.|Attendez la fin de la vérification anti-robot, puis réessayez.|Warte, bis die Bot-Prüfung fertig ist, und versuche es erneut.|ボット確認が終わってから、もう一度お試しください。
We couldn’t check that you’re not a bot. Please try again.|No hemos podido comprobar que no eres un bot. Inténtalo de nuevo.|Nous n’avons pas pu vérifier que vous n’êtes pas un robot. Réessayez.|Wir konnten nicht prüfen, ob du ein Bot bist. Versuche es erneut.|ボットでないことを確認できませんでした。もう一度お試しください。
Please create your account on the Twilight Games website.|Crea tu cuenta en la web de Twilight Games.|Créez votre compte sur le site de Twilight Games.|Bitte erstelle dein Konto auf der Website von Twilight Games.|Twilight Gamesのサイトでアカウントを作成してください。
No player has that name.|Ningún jugador tiene ese nombre.|Aucun joueur ne porte ce nom.|Kein Spieler hat diesen Namen.|その名前のプレイヤーはいません。
You can’t report yourself.|No puedes denunciarte a ti mismo.|Vous ne pouvez pas vous signaler vous-même.|Du kannst dich nicht selbst melden.|自分を報告することはできません。
You’ve already reported this player. We’ll look into it.|Ya has denunciado a este jugador. Lo revisaremos.|Vous avez déjà signalé ce joueur. Nous allons examiner cela.|Du hast diesen Spieler schon gemeldet. Wir sehen es uns an.|このプレイヤーは報告済みです。内容を確認します。
You’ve sent a lot today. Please try again tomorrow.|Has enviado muchos hoy. Inténtalo mañana.|Vous en avez envoyé beaucoup aujourd’hui. Réessayez demain.|Du hast heute schon viel gesendet. Versuche es morgen wieder.|本日の送信上限に達しました。明日もう一度お試しください。
Type the player’s username.|Escribe el nombre de usuario del jugador.|Saisissez le nom d’utilisateur du joueur.|Gib den Benutzernamen des Spielers ein.|プレイヤーのユーザー名を入力してください。
Tell us a bit more so we can help.|Cuéntanos un poco más para poder ayudarte.|Donnez-nous un peu plus de détails pour que nous puissions vous aider.|Erzähl uns etwas mehr, damit wir helfen können.|もう少し詳しく教えてください。
That’s too long. Please shorten it.|Es demasiado largo. Acórtalo.|C’est trop long. Raccourcissez-le.|Das ist zu lang. Bitte kürze es.|長すぎます。短くしてください。
This account is suspended. Contact support if you think this is a mistake.|Esta cuenta está suspendida. Contacta con el equipo de ayuda si crees que es un error.|Ce compte est suspendu. Contactez l’assistance si vous pensez qu’il s’agit d’une erreur.|Dieses Konto ist gesperrt. Wende dich an den Support, wenn du das für einen Fehler hältst.|このアカウントは停止されています。誤りだと思われる場合は、サポートにお問い合わせください。
Rather use email?|¿Prefieres el correo?|Vous préférez l’e-mail ?|Lieber per E-Mail?|メールでのお問い合わせ：
Your email address|Tu correo electrónico|Votre adresse e-mail|Deine E-Mail-Adresse|あなたのメールアドレス
My account is suspended|Mi cuenta está suspendida|Mon compte est suspendu|Mein Konto ist gesperrt|アカウントの停止
`
  .trim()
  .split('\n')
  .map((row) => row.split('|'));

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
