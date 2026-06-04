import fs from "fs";

const paths = [
  "src/components/SettingsApp.tsx",
  "src/components/WorldbookApp.tsx",
  "src/components/ChatApp.tsx"
];

paths.forEach(p => {
  let text = fs.readFileSync(p, "utf-8");
  // Replace old header styles with iOS-style blurred translucent headers
  text = text.replace(/bg-white shrink-0/g, "bg-white/85 backdrop-blur-md shrink-0");
  text = text.replace(/bg-\[#EDEDED\] shrink-0/g, "bg-[#EDEDED]/85 backdrop-blur-md shrink-0");
  text = text.replace(/bg-\[#F2F2F7\] shrink-0/g, "bg-[#F2F2F7]/85 backdrop-blur-md shrink-0");
  
  // Make the parent relative or remove overflow hidden so blur works over scrolling content
  // actually just ensuring the header has `absolute` or `sticky` top-0 z-20. 
  // Let's refine the script:
  fs.writeFileSync(p, text, "utf-8");
});

console.log("Translucent done");
