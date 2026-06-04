import fs from "fs";

const paths = [
  "src/components/SettingsApp.tsx",
  "src/components/WorldbookApp.tsx",
  "src/components/MusicApp.tsx",
  "src/components/ChatApp.tsx"
];

paths.forEach(p => {
  let text = fs.readFileSync(p, "utf-8");
  text = text.replace(/pt-12 pb-3/g, "pt-[60px] pb-3");
  text = text.replace(/pt-12 pb-2/g, "pt-[60px] pb-2");
  text = text.replace(/pt-12 px-6 pb-6/g, "pt-[60px] px-6 pb-6");
  text = text.replace(/pt-12 pb-4/g, "pt-[60px] pb-4");
  text = text.replace(/className="pt-12/g, "className=\"pt-[60px]");
  text = text.replace(/className="flex items-center px-4 pt-12/g, "className=\"flex items-center px-4 pt-[60px]");
  fs.writeFileSync(p, text, "utf-8");
});

console.log("Done");
