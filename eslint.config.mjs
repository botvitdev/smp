import js from "@eslint/js";

const names = [
	"BlockEvents",
	"ClientEvents",
	"console",
	"EntityEvents",
	"global",
	"ID",
	"Ingredient",
	"Item",
	"ItemEvents",
	"Java",
	"NativeEvents",
	"PlayerEvents",
	"ServerEvents",
	"StartupEvents",
	"Text",
	"Utils",
];

export default [
	js.configs.recommended,
	{
		files: ["pack/kubejs/**/*.js"],
		languageOptions: {
			ecmaVersion: 2020,
			sourceType: "script",
			globals: Object.fromEntries(names.map((n) => [n, "readonly"])),
		},
	},
];
