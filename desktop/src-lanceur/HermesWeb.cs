// Hermes Web — lanceur silencieux (sous-système graphique, aucune console).
// Hermes-Web.exe : un double-clic, zéro fenêtre cmd.
//   1) le moteur hermes-ui.ps1 start démarre dans une console NON CRÉÉE
//      (desktop\diag-lanceur.ps1 : journal uniforme lanceur-manuel.log) ;
//   2) le splash + pastille (desktop\splash-tray.ps1) affiche les étapes.
// Second double-clic pendant qu'un splash vit : le moteur seul, chemin
// « déjà démarrée » = focus de l'onglet, jamais une seconde pile.
// « Hermes-Web.exe stop » = arrêt propre, sans splash.
// Compilé par desktop\build-lanceur.bat avec le compilateur C# intégré à
// Windows — code C# 5 volontairement (pas de syntaxe moderne ici).
using System;
using System.Diagnostics;
using System.Threading;

namespace HermesWeb
{
    internal static class Program
    {
        [STAThread]
        private static int Main(string[] args)
        {
            string racine = System.IO.Path.GetDirectoryName(
                System.Reflection.Assembly.GetExecutingAssembly().Location);
            string desktop = System.IO.Path.Combine(racine, "desktop");
            string moteur = System.IO.Path.Combine(desktop, "hermes-ui.ps1");

            bool arret = args.Length > 0 &&
                string.Equals(args[0], "stop", StringComparison.OrdinalIgnoreCase);
            if (arret)
            {
                LanceCache("-NoProfile -ExecutionPolicy Bypass -File \"" + moteur + "\" stop", true);
                return 0;
            }

            // Splash déjà vivant ? → focus de l'onglet seulement.
            bool splashVivant = false;
            try
            {
                using (Mutex.OpenExisting("Local\\HermesWeb-Splash"))
                {
                    splashVivant = true;
                }
            }
            catch (WaitHandleCannotBeOpenedException) { splashVivant = false; }
            catch (UnauthorizedAccessException) { splashVivant = true; }

            if (splashVivant)
            {
                LanceCache("-NoProfile -ExecutionPolicy Bypass -File \"" + moteur + "\" start", false);
                return 0;
            }

            LanceCache("-NoProfile -ExecutionPolicy Bypass -File \"" +
                System.IO.Path.Combine(desktop, "diag-lanceur.ps1") + "\"", false);
            LanceCache("-NoProfile -ExecutionPolicy Bypass -STA -WindowStyle Hidden -File \"" +
                System.IO.Path.Combine(desktop, "splash-tray.ps1") + "\"", false);
            return 0;
        }

        // Console jamais créée : c'est LE geste du silence total — le moteur
        // et tous ses enfants naissent et vivent sans fenêtre.
        private static Process LanceCache(string arguments, bool attendre)
        {
            ProcessStartInfo p = new ProcessStartInfo();
            p.FileName = "powershell.exe";
            p.Arguments = arguments;
            p.UseShellExecute = false;
            p.CreateNoWindow = true;
            Process proc = Process.Start(p);
            if (attendre) { proc.WaitForExit(); }
            return proc;
        }
    }
}
