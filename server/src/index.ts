import express from 'express';
import http from 'http';
import bodyParser from 'body-parser';
import { setupWS } from './ws';
import sessionRouter from './routes/session';
import mcpRouter from './routes/mcp';
import adminRouter from './routes/admin';

const app = express();
app.use(bodyParser.json());
app.use('/api/session', sessionRouter);
app.use('/mcp', mcpRouter);
app.use('/api/admin', adminRouter);

const server = http.createServer(app);
const { broadcast } = setupWS(server);

const PORT = process.env.PORT || 3000;
server.listen(PORT, ()=> console.log('server listening on', PORT));
