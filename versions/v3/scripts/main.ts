import { setupContact } from "./lib/contact.ts";
import { setupHome } from "./lib/home.ts";
import { setupLetters } from "./lib/letters.ts";
import { setupMenu } from "./lib/menu.ts";
import { setupProjects } from "./lib/projects.ts";
import { setupSnap } from "./lib/snap.ts";
import { setupTerminal } from "./lib/terminal.ts";
import { setupTheme } from "./lib/theme.ts";
import { setupTransitions } from "./lib/transition.ts";

setupTheme();
setupMenu();
setupTransitions();
setupTerminal();
setupLetters();
setupHome();
setupProjects();
setupContact();
setupSnap();
