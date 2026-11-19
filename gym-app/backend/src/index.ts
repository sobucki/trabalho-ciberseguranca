import "dotenv/config";
import { createApp } from "./app";
const port = process.env.PORT || 3000;
createApp().listen(port, () => {
  console.log(`API disponível na porta ${port}`);
});
