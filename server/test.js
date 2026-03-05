const { MongoMemoryServer } = require('mongodb-memory-server');
(async () => {
    try {
        console.log('Starting memory server...');
        const mongoServer = await MongoMemoryServer.create();
        console.log('URI:', mongoServer.getUri());
        process.exit(0);
    } catch (err) {
        console.error('ERROR:', err);
        process.exit(1);
    }
})();
