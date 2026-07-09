import config from "./config/config";
import { AppDataSource } from "./config/database";
import app from "./app";


const PORT: number = config.PORT;

AppDataSource.initialize()
    .then(() => {
        console.log(`DataBase Intialized`);
        app.listen(PORT, () => {
            console.log(`App is running on PORT ${PORT}`);
        })
    })
    .catch((err) => {
        console.log(`Error Found: ${err}`);
    })