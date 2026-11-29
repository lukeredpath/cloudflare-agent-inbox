import { render } from "preact";
import { App } from "./app.tsx";
import { colorScheme } from "./color-scheme.ts";
import "./style.css";

colorScheme.apply(colorScheme.load());
render(<App />, document.getElementById("root")!);
