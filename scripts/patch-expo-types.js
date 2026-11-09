const fs = require('fs');
const path = require('path');

const target = path.join(__dirname, '..', 'node_modules', 'expo', 'types', 'index.d.ts');
if (fs.existsSync(target)) {
  let content = fs.readFileSync(target, 'utf8');
  if (content.includes("import './react-native-web';")) {
    content = content.replace("import './react-native-web';", "// import './react-native-web';");
    fs.writeFileSync(target, content, 'utf8');
    console.log('[patch-expo-types] Successfully patched expo/types/index.d.ts');
  }
}
