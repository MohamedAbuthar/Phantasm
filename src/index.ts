import 'reflect-metadata';
import dotenv from 'dotenv';
dotenv.config();

import { app } from './config/app';
import { AppDataSource } from './config/data-source';


const port = Number(process.env.PORT || 4000);

async function bootstrap(): Promise<void> {
  try {
    await AppDataSource.initialize();
    // eslint-disable-next-line no-console
    console.log('Database connected');

    app.listen(port, () => {
      // eslint-disable-next-line no-console
      console.log(`Server listening on port ${port}`);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to start application', error);
    process.exit(1);
  }
}

void bootstrap();


