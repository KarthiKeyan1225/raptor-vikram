import React, { useState, useRef, useEffect } from 'react';
import {
  Plus, Save, Upload, Settings, LogOut, BookOpen, Search, Video, MessageSquareText,
  Palette, Eraser, Crop, Move, Target, Wand2, Users, Lightbulb, Table, Sigma, Shapes, Box
} from 'lucide-react';

const AISmartBoard = () => {
  const [lessonContent, setLessonContent] = useState("");
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [quizContent, setQuizContent] = useState("");

  const [showLessonModal, setShowLessonModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showTopicForm, setShowTopicForm] = useState(false);
  const [topic, setTopic] = useState("");
  const [grade, setGrade] = useState("6");
  const [showPhET, setShowPhET] = useState(false);


  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [context, setContext] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const [position, setPosition] = useState({ x: window.innerWidth / 2 - 48, y: window.innerHeight / 2 - 48 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const [tool, setTool] = useState('pen');
  const [color, setColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(2);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showShapePicker, setShowShapePicker] = useState(false);
  const [selectedShape, setSelectedShape] = useState(null);
  const [shapeStart, setShapeStart] = useState(null);
  const [shapeEnd, setShapeEnd] = useState(null);
  const [showShapePreview, setShowShapePreview] = useState(false);
  const [spotlightPos, setSpotlightPos] = useState(null);
  const [cropMode, setCropMode] = useState(false);
  const [cropStart, setCropStart] = useState(null);
  const [cropEnd, setCropEnd] = useState(null);

  const [history, setHistory] = useState([]);
  const [historyStep, setHistoryStep] = useState(-1);
  const [currentStroke, setCurrentStroke] = useState([]);
  const [sessions, setSessions] = useState(() => {
    try {
      const raw = localStorage.getItem('smartboard_sessions');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [showSessions, setShowSessions] = useState(false);

  const [showTablePicker, setShowTablePicker] = useState(false);
  const [pendingTable, setPendingTable] = useState(null);
  const [tablePreviewSize, setTablePreviewSize] = useState({ rows: 3, cols: 4 });

  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const ctx = canvas.getContext('2d');
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      setContext(ctx);

      setTimeout(() => loadSession(), 100);
    }

    const handleResize = () => {
      const canvas = canvasRef.current;
      if (canvas && context) {
        try {
          const imgData = context.getImageData(0, 0, canvas.width, canvas.height);
          canvas.width = window.innerWidth;
          canvas.height = window.innerHeight;
          context.putImageData(imgData, 0, 0);
        } catch (err) {
          canvas.width = window.innerWidth;
          canvas.height = window.innerHeight;
        }
      } else if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const generateLesson = async () => {
    if (!topic.trim()) {
      alert("Please enter a topic!");
      return;
    }

    setShowTopicForm(false);
    setIsGenerating(true);
    setShowLessonModal(true);
    setLessonContent("");

    try {
      const res = await fetch("http://127.0.0.1:5000/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topic.trim(), grade }),
      });
      const data = await res.json();

      if (data.lesson) {
        // Simulate ChatGPT-like streaming effect
        const text = data.lesson;
        let currentIndex = 0;

        const streamInterval = setInterval(() => {
          if (currentIndex < text.length) {
            const chunkSize = Math.floor(Math.random() * 5) + 3; // 3-7 characters at a time
            setLessonContent(text.substring(0, currentIndex + chunkSize));
            currentIndex += chunkSize;
          } else {
            clearInterval(streamInterval);
            setIsGenerating(false);
          }
        }, 30); // Stream every 30ms for smooth effect
      } else {
        setLessonContent("⚠️ Failed to generate lesson. Please try again.");
        setIsGenerating(false);
      }
    } catch (err) {
      setLessonContent("❌ Error connecting to Flask backend. Please ensure the server is running.");
      setIsGenerating(false);
      console.error(err);
    }
  };

  const openLessonForm = () => {
    setTopic("");
    setGrade("6");
    setShowTopicForm(true);
  };

  const QuizModal = ({ onClose }) => {
    const [topic, setTopic] = useState("");
    const [numQuestions, setNumQuestions] = useState(5);
    const [marks, setMarks] = useState(1);
    const [quizType, setQuizType] = useState("short_answer");
    const [loading, setLoading] = useState(false);
    const [quiz, setQuiz] = useState("");

    const handleGenerate = async () => {
      if (!topic.trim()) {
        alert("Please enter a quiz topic!");
        return;
      }

      setLoading(true);
      try {
        const res = await fetch("http://127.0.0.1:5000/generate_quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: `Create a quiz about ${topic}`,
            num_questions: numQuestions,
            marks,
            quiz_type: quizType,
          }),
        });

        const data = await res.json();
        if (data.quiz) setQuiz(data.quiz);
        else alert("Failed to generate quiz");
      } catch (err) {
        console.error(err);
        alert("Error connecting to Flask backend");
      }
      setLoading(false);
    };
  


    return (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[150]">
        <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-2xl w-full mx-4 max-h-[85vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">📝 Generate Quiz</h2>
            <button
              onClick={onClose}
              className="text-gray-600 hover:text-black text-2xl font-bold"
            >
              ×
            </button>
          </div>

          {/* 🔹 Input Fields */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Topic
              </label>
              <input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full border-2 border-gray-300 rounded-lg p-2"
                placeholder="e.g., Solar System"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Number of Questions
                </label>
                <input
                  type="number"
                  min="1"
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(Number(e.target.value))}
                  className="w-full border-2 border-gray-300 rounded-lg p-2"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Marks per Question
                </label>
                <input
                  type="number"
                  min="1"
                  value={marks}
                  onChange={(e) => setMarks(Number(e.target.value))}
                  className="w-full border-2 border-gray-300 rounded-lg p-2"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Quiz Type
              </label>
              <select
                value={quizType}
                onChange={(e) => setQuizType(e.target.value)}
                className="w-full border-2 border-gray-300 rounded-lg p-2"
              >
                <option value="short_answer">Short Answer</option>
                <option value="multiple_choice">Multiple Choice</option>
                <option value="true_false">True / False</option>
                <option value="fill_in_the_blank">Fill in the Blank</option>
              </select>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full py-2 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 transition"
            >
              {loading ? "Generating Quiz..." : "Generate Quiz"}
            </button>
          </div>

          {/* 🔹 Loading Spinner */}
          {loading && (
            <div className="flex justify-center items-center mt-6">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-red-500"></div>
            </div>
          )}

          {/* 🔹 Display Quiz Output */}
          {quiz && (
            <div className="mt-6 p-4 border-2 border-gray-300 rounded-lg bg-gray-50 whitespace-pre-wrap text-sm leading-relaxed text-gray-800">
              <h3 className="text-lg font-bold mb-2 text-gray-800">
                🧩 Generated Quiz
              </h3>
              <pre className="whitespace-pre-wrap font-sans text-gray-700">
                {quiz}
              </pre>
            </div>
          )}
        </div>
      </div>
    );
  };
  const PhETModal = ({ onClose }) => {
  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center"
      style={{ zIndex: 200 }}
    >
      <div className="bg-white w-[95vw] h-[95vh] rounded-xl shadow-2xl overflow-hidden flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2 border-b bg-gray-100">
          <h2 className="font-semibold text-gray-800">
            🔬 PhET Interactive Simulations
          </h2>
          <button
            onClick={onClose}
            className="text-xl font-bold px-3 hover:bg-gray-200 rounded"
          >
            ✕
          </button>
        </div>

        {/* 🚀 CONTENT AREA — THIS WAS THE BUG */}
        <div className="flex-1 relative">
          <webview
            src="https://phet.colorado.edu"
            style={{
              width: "100%",
              height: "100%",
            }}
            useragent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"
            allowpopups="true"
          />
        </div>

      </div>
    </div>
  );
};



  const getCanvasPoint = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const saveToHistory = () => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const dataURL = canvas.toDataURL();

    const capped = history.slice(0, historyStep + 1);
    const newHistory = [...capped, dataURL].slice(-50);
    const newStep = Math.min(newHistory.length - 1, historyStep + 1);

    setHistory(newHistory);
    setHistoryStep(newStep);
  };

  const undo = () => {
    if (historyStep >= 0) {
      const newStep = historyStep - 1;
      setHistoryStep(newStep);
      if (newStep >= 0) {
        restoreFromHistory(newStep);
      } else if (context) {
        context.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    }
  };

  const redo = () => {
    if (historyStep < history.length - 1) {
      const newStep = historyStep + 1;
      setHistoryStep(newStep);
      restoreFromHistory(newStep);
    }
  };

  const restoreFromHistory = (step) => {
    if (!context) return;
    if (step < 0) {
      context.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      return;
    }
    if (!history[step]) return;

    const img = new Image();
    img.onload = () => {
      context.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      context.drawImage(img, 0, 0);
    };
    img.src = history[step];
  };

  const persistSessions = (list) => {
    try {
      localStorage.setItem('smartboard_sessions', JSON.stringify(list));
    } catch (e) {
      console.error('Failed to persist sessions', e);
    }
  };

  const saveSession = async (name) => {
    if (!canvasRef.current) return;

    try {
      const dataURL = canvasRef.current.toDataURL();
      const id = Date.now();
      const session = {
        id,
        name: name || `Session ${new Date(id).toLocaleString()}`,
        canvas: dataURL,
        uploadedFiles,
        createdAt: new Date(id).toISOString()
      };
      const updated = [session, ...sessions].slice(0, 10);
      setSessions(updated);
      persistSessions(updated);
      alert('Session saved to local storage');
    } catch (error) {
      console.error('Failed to save session:', error);
      alert('Failed to save session');
    }
  };

  const loadSession = (sessionId) => {
    if (!context) return;
    try {
      const chosen = (sessions || []).find(s => s.id === sessionId) || sessions[0];
      if (!chosen) {
        return;
      }
      const img = new Image();
      img.onload = () => {
        context.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        context.drawImage(img, 0, 0);
        setHistory([chosen.canvas]);
        setHistoryStep(0);
        setUploadedFiles(chosen.uploadedFiles || []);
      };
      img.src = chosen.canvas;
    } catch (error) {
      console.error('Failed to load session:', error);
    }
  };

  const exportCanvas = () => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const dataURL = canvas.toDataURL('image/png');

    const link = document.createElement('a');
    link.download = `smartboard_${new Date().toISOString().slice(0, 10)}.png`;
    link.href = dataURL;
    link.click();
  };

  useEffect(() => {
    const handleKeyPress = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
      if ((e.ctrlKey || e.metaKey) && ((e.shiftKey && e.key.toLowerCase() === 'z') || e.key.toLowerCase() === 'y')) {
        e.preventDefault();
        redo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveSession();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [historyStep, history, sessions]);

  const placeFileOnCanvas = (file, x, y) => {
    if (file.type === 'image') {
      const img = new Image();
      img.onload = () => {
        if (context) {
          const maxWidth = canvasRef.current.width * 0.5;
          const maxHeight = canvasRef.current.height * 0.5;
          let width = img.width;
          let height = img.height;

          if (width > maxWidth || height > maxHeight) {
            const ratio = Math.min(maxWidth / width, maxHeight / height);
            width *= ratio;
            height *= ratio;
          }

          context.drawImage(img, x - width / 2, y - height / 2, width, height);
        }
      };
      img.src = file.data;
    } else if (file.type === 'csv') {
      const lines = file.data.split('\n').filter(line => line.trim()).slice(0, 10);
      context.save();
      context.font = '12px monospace';
      context.fillStyle = '#000000';

      lines.forEach((line, i) => {
        const truncated = line.length > 60 ? line.substring(0, 60) + '...' : line;
        context.fillText(truncated, x - 200, y + i * 16);
      });

      context.restore();
    } else if (file.type === 'json') {
      const preview = JSON.stringify(file.json, null, 2).split('\n').slice(0, 10);
      context.save();
      context.font = '12px monospace';
      context.fillStyle = '#000000';

      preview.forEach((line, i) => {
        const truncated = line.length > 60 ? line.substring(0, 60) + '...' : line;
        context.fillText(truncated, x - 200, y + i * 16);
      });
      context.restore();
    }
  };

  const startDrawing = (e) => {
    if (!context) return;

    const unplacedFile = uploadedFiles.find(f => !f.placed);
    if (unplacedFile) {
      const { x, y } = getCanvasPoint(e);
      placeFileOnCanvas(unplacedFile, x, y);
      setUploadedFiles(prev => prev.map(f =>
        f === unplacedFile ? { ...f, placed: true } : f
      ));
      saveToHistory();
      return;
    }

    if (tool === 'table' && pendingTable) {
      const p = getCanvasPoint(e);
      drawTableOnCanvas(context, p.x, p.y, pendingTable);
      setPendingTable(null);
      setShowTablePicker(false);
      setTool('pen');
      saveToHistory();
      return;
    }

    if (tool === 'move') return;

    const { x, y } = getCanvasPoint(e);

    if (tool === 'spotlight') {
      setSpotlightPos({ x, y });
      return;
    }

    if (tool === 'crop') {
      setCropMode(true);
      setCropStart({ x, y });
      setCropEnd({ x, y });
      return;
    }

    if (selectedShape) {
      setShapeStart({ x, y });
      setShapeEnd({ x, y });
      setShowShapePreview(true);
      setIsDrawing(true);
      context.globalCompositeOperation = 'source-over';
      return;
    }

    setIsDrawing(true);
    context.beginPath();
    context.moveTo(x, y);
    setCurrentStroke([{ x, y, color, lineWidth, tool }]);

    if (tool === 'eraser') {
      context.globalCompositeOperation = 'destination-out';
      context.lineWidth = Math.max(12, lineWidth * 6);
    } else {
      context.globalCompositeOperation = 'source-over';
      context.strokeStyle = color;
      context.lineWidth = tool === 'pencil' ? Math.max(1, lineWidth * 0.6) : lineWidth;
    }
  };

  const draw = (e) => {
    if (!context) return;

    if (cropMode) {
      const { x, y } = getCanvasPoint(e);
      setCropEnd({ x, y });
      return;
    }

    if (isDrawing && selectedShape && shapeStart) {
      const p = getCanvasPoint(e);
      setShapeEnd(p);
      return;
    }

    if (!isDrawing) return;

    const { x, y } = getCanvasPoint(e);
    setCurrentStroke(prev => [...prev, { x, y }]);

    if (tool === 'dotPen') {
      context.fillStyle = color;
      context.beginPath();
      context.arc(x, y, Math.max(1, lineWidth), 0, Math.PI * 2);
      context.fill();
    } else {
      context.lineTo(x, y);
      context.stroke();
    }
  };

  const stopDrawing = (e) => {
    if (!context) return;

    if (cropMode && cropStart && cropEnd) {
      const x = Math.min(cropStart.x, cropEnd.x);
      const y = Math.min(cropStart.y, cropEnd.y);
      const width = Math.abs(cropEnd.x - cropStart.x);
      const height = Math.abs(cropEnd.y - cropStart.y);

      if (width > 0 && height > 0) {
        try {
          const imageData = context.getImageData(x, y, width, height);
          context.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          context.putImageData(imageData, x, y);
        } catch (err) {
          console.error(err);
        }
      }

      setCropMode(false);
      setCropStart(null);
      setCropEnd(null);
      setTool('pen');
      setIsDrawing(false);
      saveToHistory();
      return;
    }

    if (selectedShape && shapeStart) {
      const { x, y } = getCanvasPoint(e);

      context.strokeStyle = color;
      context.lineWidth = lineWidth;
      context.globalCompositeOperation = 'source-over';

      drawShapeOnCanvas(context, selectedShape, shapeStart, { x, y }, { lineWidth, color });

      setShapeStart(null);
      setShapeEnd(null);
      setShowShapePreview(false);
      saveToHistory();
    }

    if (isDrawing && currentStroke.length > 0) {
      saveToHistory();
      setCurrentStroke([]);
    }

    setIsDrawing(false);
    try {
      context.closePath();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToolSelect = (selectedTool) => {
    if (selectedTool === 'color') {
      setShowColorPicker(!showColorPicker);
      setShowShapePicker(false);
      setShowTablePicker(false);
      return;
    }

    if (selectedTool === 'shapes') {
      setShowShapePicker(!showShapePicker);
      setShowColorPicker(false);
      setShowTablePicker(false);
      return;
    }

    if (selectedTool === 'table') {
      setShowTablePicker(!showTablePicker);
      setShowColorPicker(false);
      setShowShapePicker(false);
      setTool('table');
      return;
    }

    setTool(selectedTool);
    setSelectedShape(null);
    setCropMode(false);
    setSpotlightPos(null);
    setShowColorPicker(false);
    setShowShapePicker(false);
    setShowTablePicker(false);
  };

  const handleShapeSelect = (shape) => {
    setSelectedShape(shape);
    setTool('shape');
    setShowShapePicker(false);
  };

  const drawShapeOnCanvas = (ctx, shape, start, end, opts = {}) => {
    const { lineWidth: lw = 2, color: stroke = '#000000' } = opts;
    ctx.save();
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;

    const x = Math.min(start.x, end.x);
    const y = Math.min(start.y, end.y);
    const w = Math.abs(end.x - start.x);
    const h = Math.abs(end.y - start.y);

    if (shape === 'rectangle') {
      ctx.strokeRect(x, y, w, h);
    } else if (shape === 'roundedRectangle') {
      const r = Math.min(20, Math.min(w, h) / 4);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.stroke();
    } else if (shape === 'circle') {
      const radius = Math.min(w, h) / 2;
      const cx = x + w / 2;
      const cy = y + h / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    } else if (shape === 'ellipse') {
      const cx = x + w / 2;
      const cy = y + h / 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.abs(w / 2), Math.abs(h / 2), 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (shape === 'triangle') {
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.stroke();
    } else if (shape === 'diamond') {
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y);
      ctx.lineTo(x + w, y + h / 2);
      ctx.lineTo(x + w / 2, y + h);
      ctx.lineTo(x, y + h / 2);
      ctx.closePath();
      ctx.stroke();
    } else if (shape === 'line') {
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
    } else if (shape === 'arrow') {
      const angle = Math.atan2(end.y - start.y, end.x - start.x);
      const headLength = Math.max(10, Math.min(20, Math.hypot(w, h) * 0.1));
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(end.x, end.y);
      ctx.lineTo(end.x - headLength * Math.cos(angle - Math.PI / 6), end.y - headLength * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(end.x - headLength * Math.cos(angle + Math.PI / 6), end.y - headLength * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.stroke();
    }

    ctx.restore();
  };

  const clearCanvas = () => {
    if (context) {
      context.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      saveToHistory();
    }
  };

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleClick = () => {
    if (!isDragging) {
      setShowMenu(!showMenu);
    }
  };

  const drawTableOnCanvas = (ctx, startX, startY, tableConfig) => {
    const { rows, cols, cellWidth = 80, cellHeight = 40, stroke = color } = tableConfig;
    const width = cols * cellWidth;
    const height = rows * cellHeight;

    const x = Math.max(0, Math.min(startX - Math.floor(width / 2), canvasRef.current.width - width));
    const y = Math.max(0, Math.min(startY - Math.floor(height / 2), canvasRef.current.height - height));

    ctx.save();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(1, lineWidth);
    ctx.beginPath();

    ctx.rect(x, y, width, height);

    for (let c = 1; c < cols; c++) {
      const lx = x + c * cellWidth;
      ctx.moveTo(lx, y);
      ctx.lineTo(lx, y + height);
    }

    for (let r = 1; r < rows; r++) {
      const ly = y + r * cellHeight;
      ctx.moveTo(x, ly);
      ctx.lineTo(x + width, ly);
    }

    ctx.stroke();
    ctx.closePath();
    ctx.restore();
  };

  const confirmTableSize = (rows, cols) => {
    setPendingTable({
      rows,
      cols,
      cellWidth: 80,
      cellHeight: 40,
      stroke: color
    });
    setShowTablePicker(false);
    setTool('table');
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);

    if (files.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'text/csv', 'application/json'];
      if (!validTypes.includes(file.type)) {
        alert(`Invalid file type: ${file.name}. Please upload images, CSV, or JSON files.`);
        continue;
      }

      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        alert(`File too large: ${file.name}. Maximum size is 10MB.`);
        continue;
      }

      try {
        if (file.type.startsWith('image/')) {
          await processImageFile(file);
        } else if (file.type === 'text/csv') {
          await processCSVFile(file);
        } else if (file.type === 'application/json') {
          await processJSONFile(file);
        }

        setUploadProgress(((i + 1) / files.length) * 100);
      } catch (error) {
        console.error(`Error processing ${file.name}:`, error);
        alert(`Failed to process ${file.name}`);
      }
    }

    setIsUploading(false);
    setTimeout(() => setUploadProgress(0), 1000);
  };

  const processImageFile = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        setUploadedFiles(prev => [...prev, {
          name: file.name,
          type: 'image',
          size: file.size,
          timestamp: new Date().toISOString(),
          data: e.target.result,
          placed: false
        }]);
        resolve();
      };

      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const processCSVFile = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        const text = e.target.result;
        setUploadedFiles(prev => [...prev, {
          name: file.name,
          type: 'csv',
          size: file.size,
          timestamp: new Date().toISOString(),
          data: text,
          placed: false
        }]);
        resolve();
      };

      reader.onerror = reject;
      reader.readAsText(file);
    });
  };

  const processJSONFile = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const rawText = e.target.result;
          const parsed = JSON.parse(rawText);

          setUploadedFiles(prev => [...prev, {
            name: file.name,
            type: 'json',
            size: file.size,
            timestamp: new Date().toISOString(),
            data: rawText,
            json: parsed,
            placed: false
          }]);

          resolve();
        } catch (error) {
          reject(new Error('Invalid JSON format'));
        }
      };

      reader.onerror = reject;
      reader.readAsText(file);
    });
  };

  const TablePicker = () => {
    const max = 8;
    const cells = [];
    for (let r = 1; r <= max; r++) {
      const row = [];
      for (let c = 1; c <= max; c++) {
        const isActive = r <= tablePreviewSize.rows && c <= tablePreviewSize.cols;
        row.push(
          <div
            key={`cell-${r}-${c}`}
            onMouseEnter={() => setTablePreviewSize({ rows: r, cols: c })}
            onClick={() => confirmTableSize(r, c)}
            className={`w-6 h-6 border ${isActive ? 'bg-gray-800 border-gray-800' : 'bg-white border-gray-300'} cursor-pointer`}
          />
        );
      }
      cells.push(<div key={`row-${r}`} className="flex gap-1">{row}</div>);
    }

    return (
      <div className="p-2 bg-white rounded-lg border-2 border-gray-300 shadow-md">
        <div className="text-xs font-medium mb-2">Select table size</div>
        <div className="grid gap-1">
          {cells}
        </div>
        <div className="mt-2 text-xs text-gray-600">Hover and click to choose (click canvas to place)</div>
      </div>
    );
  };

  const UploadModal = () => {
    if (!showUploadModal) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center" style={{ zIndex: 100 }}>
        <div className="bg-white rounded-xl shadow-2xl p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800">Upload Dataset</h2>
            <button
              onClick={() => setShowUploadModal(false)}
              className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
            >
              ×
            </button>
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 mb-4 text-center hover:border-red-500 transition-colors">
            <Upload className="w-12 h-12 mx-auto mb-3 text-gray-400" />
            <p className="text-gray-600 mb-2">Drag and drop files here or</p>
            <label className="inline-block px-4 py-2 bg-red-500 text-white rounded-lg cursor-pointer hover:bg-red-600 transition-colors">
              Browse Files
              <input
                type="file"
                multiple
                accept="image/*,.csv,.json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            <p className="text-xs text-gray-500 mt-2">Supported: Images (PNG, JPG, GIF), CSV, JSON (Max 10MB)</p>
          </div>

          {isUploading && (
            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Uploading...</span>
                <span>{Math.round(uploadProgress)}%</span>
              </div>
            </div>
          )}

          <div className="flex gap-3 mt-6">
            <button
              onClick={() => setShowUploadModal(false)}
              className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
            >
              Close
            </button>
            {uploadedFiles.length > 0 && (
              <button
                onClick={() => {
                  setUploadedFiles([]);
                }}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-semibold"
              >
                Clear All
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  const PendingTableHint = () => {
    const unplacedFile = uploadedFiles.find(f => !f.placed);
    

    if (unplacedFile) {
      return (
        <div style={{ position: 'fixed', left: 16, bottom: 120, zIndex: 50 }} className="bg-blue-100 border border-blue-300 p-3 rounded-lg shadow-lg">
          <div className="text-sm font-semibold mb-1">📁 Click on canvas to place file:</div>
          <div className="text-xs text-gray-700">{unplacedFile.name}</div>
        </div>
      );
    }

    if (!pendingTable) return null;
    return (
      <div style={{ position: 'fixed', left: 16, bottom: 120, zIndex: 50 }} className="bg-yellow-100 border border-yellow-300 p-2 rounded">
        <div className="text-xs">Click on the canvas to place a {pendingTable.rows} × {pendingTable.cols} table.</div>
      </div>
    );
  };

  useEffect(() => {
    const handleMove = (e) => {
      if (tool === 'spotlight' && spotlightPos) {
        setSpotlightPos({ x: e.clientX, y: e.clientY });
      }
    };
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, [tool, spotlightPos]);

  return (
    <div className="flex flex-col h-screen bg-white overflow-hidden select-none">
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0 cursor-crosshair"
        onMouseDown={startDrawing}
        onMouseMove={(e) => { draw(e); handleMouseMove(e); }}
        onMouseUp={(e) => { stopDrawing(e); handleMouseUp(); }}
        onMouseLeave={(e) => { stopDrawing(e); handleMouseUp(); }}
        style={{ zIndex: 1 }}
      />

      {tool === 'spotlight' && spotlightPos && (
        <div
          className="absolute pointer-events-none"
          style={{
            left: 0,
            top: 0,
            width: '100%',
            height: '100%',
            background: `radial-gradient(circle 150px at ${spotlightPos.x}px ${spotlightPos.y}px, transparent 0%, rgba(0,0,0,0.7) 100%)`,
            zIndex: 2
          }}
          onMouseMove={(e) => setSpotlightPos({ x: e.clientX, y: e.clientY })}
        />
      )}

      {cropMode && cropStart && cropEnd && (
        <div
          className="absolute border-2 border-dashed border-blue-500 bg-blue-100 bg-opacity-20 pointer-events-none"
          style={{
            left: Math.min(cropStart.x, cropEnd.x),
            top: Math.min(cropStart.y, cropEnd.y),
            width: Math.abs(cropEnd.x - cropStart.x),
            height: Math.abs(cropEnd.y - cropStart.y),
            zIndex: 3
          }}
        />
      )}

      {showShapePreview && selectedShape && shapeStart && shapeEnd && (
        <svg className="absolute pointer-events-none" style={{ left: 0, top: 0, width: '100%', height: '100%', zIndex: 4 }}>
          <rect
            x={Math.min(shapeStart.x, shapeEnd.x)}
            y={Math.min(shapeStart.y, shapeEnd.y)}
            width={Math.abs(shapeEnd.x - shapeStart.x)}
            height={Math.abs(shapeEnd.y - shapeStart.y)}
            fill="none"
            stroke="#444"
            strokeDasharray="6,6"
            strokeWidth="1.5"
          />
        </svg>
      )}

      <div className="relative flex items-center justify-between px-6 py-3 border-b-2 border-gray-200 bg-white" style={{ zIndex: 10 }}>
        <button
          onClick={() => {
            if (!context) return;
            context.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
            setHistory([]);
            setHistoryStep(-1);
          }}
          className="flex items-center gap-2 px-5 py-2.5 border-2 border-black rounded-lg hover:bg-gray-50 transition-colors font-semibold"
        >
          <Plus className="w-5 h-5" />
          New Board
        </button>

        <h1 className="text-3xl font-bold text-black">AI Smart Board</h1>

        <div className="flex items-center gap-3 px-4 py-2 border-2 border-red-500 rounded-lg">
          <button className="flex items-center gap-2 px-3 py-1.5 bg-red-500 text-white rounded font-semibold text-sm">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
            LIVE
          </button>
          <button className="p-1.5 hover:bg-gray-100 rounded">
            <Video className="w-5 h-5 text-gray-700" />
          </button>
          <button className="p-1.5 hover:bg-gray-100 rounded">
            <Users className="w-5 h-5 text-gray-700" />
          </button>
        </div>
      </div>

      <div className="relative flex flex-1 overflow-hidden" onMouseMove={handleMouseMove} onMouseUp={handleMouseUp}>
        <div className="relative flex flex-col items-center py-6 px-4 border-r-2 border-gray-200 bg-gray-50 gap-6" style={{ zIndex: 10 }}>
          <button
            onClick={() => saveSession()}
            className="flex flex-col items-center gap-2 p-2 hover:bg-gray-200 rounded-lg transition-colors"
            title="Save Session (Ctrl+S)"
          >
            <Save className="w-7 h-7 text-gray-700" />
            <span className="text-xs text-gray-700 font-medium">Save</span>
          </button>
          <button
            onClick={exportCanvas}
            className="flex flex-col items-center gap-2 p-2 hover:bg-gray-200 rounded-lg transition-colors"
            title="Export as Image"
          >
            <svg className="w-7 h-7 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span className="text-xs text-gray-700 font-medium">Export</span>
          </button>
          <button
            onClick={() => setShowUploadModal(true)}
            className="flex flex-col items-center gap-2 p-2 hover:bg-gray-200 rounded-lg transition-colors relative"
          >
            <Upload className="w-7 h-7 text-gray-700" />
            <span className="text-xs text-gray-700 font-medium">Upload</span>
            {uploadedFiles.length > 0 && (
              <span className="absolute -top-1 -right-1 text-xs bg-red-500 text-white px-1.5 py-0.5 rounded-full font-bold">{uploadedFiles.length}</span>
            )}
          </button>
          <button className="flex flex-col items-center gap-2 p-2 hover:bg-gray-200 rounded-lg transition-colors">
            <Settings className="w-7 h-7 text-gray-700" />
            <span className="text-xs text-gray-700 font-medium">Settings</span>
          </button>
          <div className="flex-1" />
          <button
            onClick={() => setShowSessions(true)}
            className="flex flex-col items-center gap-2 p-2 hover:bg-gray-200 rounded-lg transition-colors"
            title="Load Session"
          >
            <svg className="w-7 h-7 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v16h16M8 12h8M8 8h8M8 16h6" />
            </svg>
            <span className="text-xs text-gray-700 font-medium">Sessions</span>
          </button>
        </div>

        <div className="relative flex-1 flex items-center justify-center bg-gray-50">
          <div
            className="absolute"
            style={{
              left: `${position.x}px`,
              top: `${position.y}px`,
              cursor: isDragging ? 'grabbing' : 'grab',
              zIndex: 5
            }}
          >
            <div className="relative">
              <div
                className="w-24 h-24 border-4 border-black rounded-full flex items-center justify-center bg-white shadow-lg hover:shadow-xl transition-shadow"
                onMouseDown={handleMouseDown}
                onClick={handleClick}
              >
                <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M12 19l7-7 3 3-7 7-3-3z" />
                  <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                  <path d="M2 2l7.586 7.586" />
                </svg>
              </div>

              {showMenu && (
                <>
                  <button
                    onClick={openLessonForm}
                    className="absolute -top-28 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 hover:scale-105 transition-transform"
                  >
                    <div className="w-16 h-16 border-3 border-red-500 rounded-full flex items-center justify-center bg-white shadow-md hover:shadow-lg">
                      <BookOpen className="w-7 h-7 text-red-500" />
                    </div>
                    <span className="text-xs font-semibold text-gray-800 text-center leading-tight whitespace-nowrap">
                      Generate<br />Lesson
                    </span>
                  </button>

                  <button className="absolute top-1/2 -left-28 -translate-y-1/2 flex flex-col items-center gap-2 hover:scale-105 transition-transform">
                    <div className="w-16 h-16 border-3 border-red-500 rounded-full flex items-center justify-center bg-white shadow-md hover:shadow-lg">
                      <Search className="w-7 h-7 text-red-500" />
                    </div>
                    <span className="text-xs font-semibold text-gray-800 whitespace-nowrap">Image Search</span>
                  </button>

                  <button className="absolute top-1/2 -right-28 -translate-y-1/2 flex flex-col items-center gap-2 hover:scale-105 transition-transform">
                    <div className="w-16 h-16 border-3 border-red-500 rounded-full flex items-center justify-center bg-white shadow-md hover:shadow-lg">
                      <Video className="w-7 h-7 text-red-500" />
                    </div>
                    <span className="text-xs font-semibold text-gray-800 whitespace-nowrap">Video Search</span>
                  </button>

                  <button
                    onClick={() => setShowQuizModal(true)}
                    className="absolute -bottom-28 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 hover:scale-105 transition-transform"
                  >
                    <div className="w-16 h-16 border-3 border-red-500 rounded-full flex items-center justify-center bg-white shadow-md hover:shadow-lg">
                      <MessageSquareText className="w-7 h-7 text-red-500" />

                    </div>
                    <span className="text-xs font-semibold text-gray-800 whitespace-nowrap">Generate Quiz</span>
                  </button>

                </>
              )}


            </div>
          </div>
        </div>

        <div className="relative flex flex-col items-center py-6 px-4 border-l-2 border-gray-200 bg-gray-50 gap-6" style={{ zIndex: 10 }}>
          <button
            onClick={undo}
            disabled={historyStep < 0}
            className={`flex flex-col items-center gap-2 p-2 rounded-lg transition-colors ${historyStep >= 0 ? 'hover:bg-gray-200' : 'opacity-50 cursor-not-allowed'}`}
            title="Undo (Ctrl+Z)"
          >
            <svg className="w-7 h-7 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
            </svg>
            <span className="text-xs text-gray-700 font-medium">Undo</span>
          </button>
          <button
            onClick={redo}
            disabled={historyStep >= history.length - 1 || history.length === 0}
            className={`flex flex-col items-center gap-2 p-2 rounded-lg transition-colors ${historyStep < history.length - 1 && history.length > 0 ? 'hover:bg-gray-200' : 'opacity-50 cursor-not-allowed'}`}
            title="Redo (Ctrl+Shift+Z)"
          >
            <svg className="w-7 h-7 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2m18-10l-6 6m6-6l-6-6" />
            </svg>
            <span className="text-xs text-gray-700 font-medium">Redo</span>
          </button>
          <button
            onClick={clearCanvas}
            className="flex flex-col items-center gap-2 p-2 hover:bg-gray-200 rounded-lg transition-colors"
            title="Clear Canvas"
          >
            <svg className="w-7 h-7 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            <span className="text-xs text-gray-700 font-medium">Clear</span>
          </button>
          <div className="flex-1" />
          <button className="flex flex-col items-center gap-2 p-2 hover:bg-red-50 rounded-lg transition-colors">
            <LogOut className="w-7 h-7 text-red-600" />
            <span className="text-xs text-red-600 font-medium">Exit</span>
          </button>
        </div>
      </div>

      <div className="relative flex items-center justify-center gap-6 px-8 py-5 border-t-2 border-gray-200 bg-white" style={{ zIndex: 10 }}>
        <div className="border-2 border-red-500 rounded-xl px-6 py-3">
          <h3 className="text-sm font-bold text-gray-800 mb-3 text-center">Idea Sketch</h3>
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleToolSelect('pen')}
              className={`flex flex-col items-center gap-1 p-2 hover:bg-gray-100 rounded-lg transition-colors ${tool === 'pen' ? 'bg-blue-100' : ''}`}
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 19l7-7 3 3-7 7-3-3z" />
                <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
              </svg>
              <span className="text-xs font-medium">Pen</span>
            </button>

            <button
              onClick={() => handleToolSelect('pencil')}
              className={`flex flex-col items-center gap-1 p-2 hover:bg-gray-100 rounded-lg transition-colors ${tool === 'pencil' ? 'bg-blue-100' : ''}`}
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              <span className="text-xs font-medium">Pencil</span>
            </button>

            <button
              onClick={() => handleToolSelect('dotPen')}
              className={`flex flex-col items-center gap-1 p-2 hover:bg-gray-100 rounded-lg transition-colors ${tool === 'dotPen' ? 'bg-blue-100' : ''}`}
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
              </svg>
              <span className="text-xs font-medium">Dot Pen</span>
            </button>

            <button
              onClick={() => handleToolSelect('table')}
              className={`relative flex flex-col items-center gap-1 p-2 hover:bg-gray-100 rounded-lg transition-colors ${tool === 'table' ? 'bg-blue-100' : ''}`}
            >
              <Table className="w-6 h-6" />
              <span className="text-xs font-medium">Tables</span>

              {showTablePicker && (
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2">
                  <TablePicker />
                </div>
              )}
            </button>

            <button className="flex flex-col items-center gap-1 p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Sigma className="w-6 h-6" />
              <span className="text-xs font-medium">Formula</span>
            </button>

            <button
              onClick={() => handleToolSelect('shapes')}
              className={`relative flex flex-col items-center gap-1 p-2 hover:bg-gray-100 rounded-lg transition-colors ${showShapePicker ? 'bg-blue-100' : ''}`}
            >
              <Shapes className="w-6 h-6" />
              <span className="text-xs font-medium">Shapes</span>

              {showShapePicker && (
                <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 bg-white border-2 border-gray-300 rounded-xl shadow-2xl p-3 min-w-[260px] overflow-visible">
                  <div className="grid grid-cols-4 gap-3">
                    <button onClick={() => handleShapeSelect('rectangle')} className="p-3 hover:bg-gray-100 rounded-lg flex items-center justify-center" title="Rectangle">
                      <div style={{ width: 28, height: 20, border: '2px solid #000' }} />
                    </button>
                    <button onClick={() => handleShapeSelect('roundedRectangle')} className="p-3 hover:bg-gray-100 rounded-lg flex items-center justify-center" title="Rounded Rectangle">
                      <div style={{ width: 28, height: 20, border: '2px solid #000', borderRadius: 6 }} />
                    </button>
                    <button onClick={() => handleShapeSelect('circle')} className="p-3 hover:bg-gray-100 rounded-lg flex items-center justify-center" title="Circle">
                      <div style={{ width: 24, height: 24, border: '2px solid #000', borderRadius: '9999px' }} />
                    </button>
                    <button onClick={() => handleShapeSelect('ellipse')} className="p-3 hover:bg-gray-100 rounded-lg flex items-center justify-center" title="Ellipse">
                      <div style={{ width: 32, height: 16, border: '2px solid #000', borderRadius: 16 }} />
                    </button>
                    <button onClick={() => handleShapeSelect('triangle')} className="p-3 hover:bg-gray-100 rounded-lg flex items-center justify-center" title="Triangle">
                      <svg width="28" height="22" viewBox="0 0 28 22">
                        <polygon points="14,2 26,20 2,20" fill="none" stroke="#000" strokeWidth="2" />
                      </svg>
                    </button>
                    <button onClick={() => handleShapeSelect('diamond')} className="p-3 hover:bg-gray-100 rounded-lg flex items-center justify-center" title="Diamond">
                      <svg width="24" height="24" viewBox="0 0 24 24">
                        <polygon points="12,2 22,12 12,22 2,12" fill="none" stroke="#000" strokeWidth="2" />
                      </svg>
                    </button>
                    <button onClick={() => handleShapeSelect('line')} className="p-3 hover:bg-gray-100 rounded-lg flex items-center justify-center" title="Line">
                      <svg width="28" height="20" viewBox="0 0 28 20">
                        <line x1="2" y1="18" x2="26" y2="2" stroke="#000" strokeWidth="2" />
                      </svg>
                    </button>
                    <button onClick={() => handleShapeSelect('arrow')} className="p-3 hover:bg-gray-100 rounded-lg flex items-center justify-center" title="Arrow">
                      <svg width="28" height="20" viewBox="0 0 28 20">
                        <defs>
                          <marker id="arrowhead" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                            <polygon points="0 0, 6 3, 0 6" fill="#000" />
                          </marker>
                        </defs>
                        <line x1="2" y1="18" x2="24" y2="2" stroke="#000" strokeWidth="2" markerEnd="url(#arrowhead)" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}
            </button>
          </div>
        </div>

        <div className="border-2 border-red-500 rounded-xl px-6 py-3">
          <h3 className="text-sm font-bold text-gray-800 mb-3 text-center">Edit Tools</h3>
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleToolSelect('color')}
              className={`relative flex flex-col items-center gap-1 p-2 hover:bg-gray-100 rounded-lg transition-colors ${showColorPicker ? 'bg-blue-100' : ''}`}
            >
              <Palette className="w-6 h-6" />
              <span className="text-xs font-medium">Colour</span>

              {showColorPicker && (
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-white border-2 border-gray-300 rounded-xl shadow-2xl p-4 min-w-[360px]">
                  <div className="flex flex-wrap gap-3 justify-start items-center">
                    {['#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080', '#8B4513', '#808080'].map((c) => (
                      <button
                        key={c}
                        onClick={() => setColor(c)}
                        aria-label={`color ${c}`}
                        className="w-10 h-10 rounded-full flex items-center justify-center"
                        style={{ outline: 'none' }}
                      >
                        <span
                          className="block rounded-full"
                          style={{ width: 28, height: 28, borderRadius: '9999px', backgroundColor: c, boxShadow: color === c ? '0 0 0 2px #000, inset 0 0 0 2px #fff' : '0 0 0 1px #cbd5e1' }}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </button>

            <button
              onClick={() => handleToolSelect('eraser')}
              className={`flex flex-col items-center gap-1 p-2 hover:bg-gray-100 rounded-lg transition-colors ${tool === 'eraser' ? 'bg-blue-100' : ''}`}
            >
              <Eraser className="w-6 h-6" />
              <span className="text-xs font-medium">Eraser</span>
            </button>

            <button
              onClick={() => handleToolSelect('crop')}
              className={`flex flex-col items-center gap-1 p-2 hover:bg-gray-100 rounded-lg transition-colors ${tool === 'crop' ? 'bg-blue-100' : ''}`}
            >
              <Crop className="w-6 h-6" />
              <span className="text-xs font-medium">Crop</span>
            </button>

            <button
              onClick={() => handleToolSelect('move')}
              className={`flex flex-col items-center gap-1 p-2 hover:bg-gray-100 rounded-lg transition-colors ${tool === 'move' ? 'bg-blue-100' : ''}`}
            >
              <Move className="w-6 h-6" />
              <span className="text-xs font-medium">Move</span>
            </button>

            <button
              onClick={() => handleToolSelect('spotlight')}
              className={`flex flex-col items-center gap-1 p-2 hover:bg-gray-100 rounded-lg transition-colors ${tool === 'spotlight' ? 'bg-blue-100' : ''}`}
            >
              <Target className="w-6 h-6" />
              <span className="text-xs font-medium">Spotlight</span>
            </button>
          </div>
        </div>

        <div className="border-2 border-red-500 rounded-xl px-6 py-3">
          <h3 className="text-sm font-bold text-gray-800 mb-3 text-center">AI Tools</h3>
          <div className="flex items-center gap-3">
            <button className="flex flex-col items-center gap-1 p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Wand2 className="w-6 h-6" />
              <span className="text-xs font-medium">AI Pen</span>
            </button>
            <button className="flex flex-col items-center gap-1 p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Search className="w-6 h-6" />
              <span className="text-xs font-medium">AI Search</span>
            </button>
          </div>
        </div>

        <div className="border-2 border-red-500 rounded-xl px-6 py-3">
          <h3 className="text-sm font-bold text-gray-800 mb-3 text-center">Smart Edu Lab</h3>
          <div className="flex items-center gap-3">
            <button className="flex flex-col items-center gap-1 p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Lightbulb className="w-6 h-6" />
              <span className="text-xs font-medium">Books</span>
            </button>
            <button
              onClick={() => setShowPhET(true)}
              className="flex flex-col items-center gap-1 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Video className="w-6 h-6" />
              <span className="text-xs font-medium">Simulations</span>
            </button>

            <button className="flex flex-col items-center gap-1 p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Box className="w-6 h-6" />
              <span className="text-xs font-medium">3D Models</span>
            </button>
          </div>
        </div>
      </div>

      <PendingTableHint />
      <UploadModal />

      {/* Topic and Grade Selection Form */}
      {showTopicForm && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center" style={{ zIndex: 150 }}>
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                <BookOpen className="w-7 h-7 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Generate Lesson</h2>
                <p className="text-sm text-gray-600">Enter topic and select grade</p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Topic <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Photosynthesis, Solar System, Fractions..."
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-red-500 focus:outline-none transition-colors text-gray-800"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Grade Level <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => (
                    <button
                      key={g}
                      onClick={() => setGrade(String(g))}
                      className={`py-3 px-4 rounded-lg font-semibold transition-all ${grade === String(g)
                          ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg scale-105'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setShowTopicForm(false)}
                className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={generateLesson}
                disabled={!topic.trim()}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl font-semibold hover:from-red-600 hover:to-pink-600 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <BookOpen className="w-5 h-5" />
                Generate
              </button>
            </div>
          </div>
        </div>
      )}
      {showQuizModal && <QuizModal onClose={() => setShowQuizModal(false)} />}
      {showPhET && <PhETModal onClose={() => setShowPhET(false)} />}
      


      {/* Lesson Generation Modal */}
      {showLessonModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center" style={{ zIndex: 150 }}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full mx-4 max-h-[85vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center px-8 py-5 border-b border-gray-200 bg-gradient-to-r from-red-50 to-pink-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-pink-500 rounded-lg flex items-center justify-center shadow-md">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">AI Lesson Generator</h2>
                  <p className="text-sm text-gray-600">Topic: <span className="font-semibold">{topic}</span> • Grade: <span className="font-semibold">{grade}</span></p>
                </div>
              </div>
              <button
                onClick={() => setShowLessonModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content Area - ChatGPT Style */}
            <div className="flex-1 overflow-y-auto bg-gray-50 p-8">
              {isGenerating && !lessonContent ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-red-200 rounded-full"></div>
                    <div className="w-16 h-16 border-4 border-red-500 rounded-full absolute top-0 left-0 animate-spin border-t-transparent"></div>
                  </div>
                  <p className="mt-6 text-lg font-semibold text-gray-700">Generating your lesson...</p>
                  <p className="mt-2 text-sm text-gray-500">AI is crafting the perfect content for you</p>
                </div>
              ) : lessonContent ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="prose prose-sm max-w-none">
                    <pre className="whitespace-pre-wrap text-gray-800 font-sans leading-relaxed text-base">
                      {lessonContent}
                      {isGenerating && (
                        <span className="inline-block w-2 h-5 bg-red-500 ml-1 animate-pulse"></span>
                      )}
                    </pre>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <BookOpen className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500">No content yet</p>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex gap-3 px-8 py-5 border-t border-gray-200 bg-white">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(lessonContent);
                  alert("Lesson copied to clipboard!");
                }}
                disabled={!lessonContent || isGenerating}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copy
              </button>
              <button
                onClick={() => {
                  setShowLessonModal(false);
                  setTimeout(() => openLessonForm(), 200);
                }}
                disabled={isGenerating}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl font-semibold hover:from-red-600 hover:to-pink-600 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <BookOpen className="w-5 h-5" />
                New Lesson
              </button>
              <button
                onClick={() => setShowLessonModal(false)}
                className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showSessions && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center" style={{ zIndex: 120 }}>
          <div className="bg-white rounded-xl shadow-2xl p-4 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-lg font-bold">Saved Sessions</h3>
              <button onClick={() => setShowSessions(false)} className="text-gray-600 hover:text-black">✕</button>
            </div>
            {sessions.length === 0 ? (
              <div className="text-sm text-gray-600">No sessions saved.</div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {sessions.map(s => (
                  <div key={s.id} className="border rounded-lg p-2 flex items-center gap-2">
                    <img src={s.canvas} alt={s.name} className="w-16 h-12 object-cover rounded border" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold truncate">{s.name}</div>
                      <div className="text-xs text-gray-500">{new Date(s.createdAt).toLocaleString()}</div>
                    </div>
                    <button
                      onClick={() => { loadSession(s.id); setShowSessions(false); }}
                      className="px-2 py-1 text-xs border rounded hover:bg-gray-50"
                    >Load</button>
                    <button
                      onClick={() => {
                        const updated = sessions.filter(x => x.id !== s.id);
                        setSessions(updated);
                        persistSessions(updated);
                      }}
                      className="ml-2 px-2 py-1 text-xs border border-red-500 text-red-600 rounded hover:bg-red-50"
                    >Delete</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};


export default AISmartBoard;