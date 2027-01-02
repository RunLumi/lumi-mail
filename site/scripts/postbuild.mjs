// The Worker also looks for a 404 page at the root of its asset directory.
import { copyFileSync } from "node:fs";

copyFileSync("dist/lumi-mail/404.html", "dist/404.html");
