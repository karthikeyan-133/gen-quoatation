import app from './server.js';

const PORT = process.env.PORT || 3016;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

export default app;