import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));

// Temporary Data Store
const complaints: any[] = [];

// API Routes
app.get("/api/complaints", (req, res) => {
  res.json(complaints);
});

app.post("/api/complaints", (req: any, res) => {
  const { image, location, description, userName } = req.body;
  const newComplaint = {
    id: Date.now().toString(),
    userName: userName || 'Anonymous User',
    image,
    location,
    description,
    status: 'Pending',
    timestamp: new Date().toISOString()
  };
  complaints.push(newComplaint);
  res.status(201).json(newComplaint);
});

app.patch("/api/complaints/:id", (req: any, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const complaint = complaints.find(c => c.id === id);
  
  if (complaint) {
    complaint.status = status;
    res.json(complaint);
  } else {
    res.status(404).json({ message: "Complaint not found" });
  }
});

app.get("/api/stats", (req, res) => {
  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'Pending').length,
    inProgress: complaints.filter(c => c.status === 'In Progress').length,
    completed: complaints.filter(c => c.status === 'Completed').length,
  };
  res.json(stats);
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
