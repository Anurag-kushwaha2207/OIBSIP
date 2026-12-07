import { useState, useEffect, useRef } from 'react';
import { Delete, Cloud, CloudRain, Sun, CloudSnow, Wind, History, X, Calendar, Camera } from 'lucide-react';

interface HistoryItem {
  expression: string;
  result: string;
}

interface WeatherData {
  temp: number;
  condition: string;
  city: string;
}

export default function Calculator() {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Update date and time every second
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Fetch weather data
    const fetchWeather = async () => {
      // APNE CITY KA NAAM YAHA LIKHIYE (Replace 'Delhi' with your city name)
      const CITY_NAME = 'Delhi'; // <-- YAHA APNA CITY NAAM LIKHIYE
      const API_KEY = 'YOUR_API_KEY_HERE'; // <-- YAHA APNI API KEY LIKHIYE
      
      try {
        // Real API call - uncomment when you add your API key
        // const response = await fetch(
        //   `https://api.openweathermap.org/data/2.5/weather?q=${CITY_NAME}&appid=${API_KEY}&units=metric`
        // );
        // const data = await response.json();
        // setWeather({
        //   temp: Math.round(data.main.temp),
        //   condition: data.weather[0].main,
        //   city: data.name
        // });

        // Mock weather data for now
        const mockWeather: WeatherData = {
          temp: 24,
          condition: 'Clear',
          city: CITY_NAME
        };
        setWeather(mockWeather);
      } catch (error) {
        console.error('Weather fetch error:', error);
      }
    };

    fetchWeather();
  }, []);

  const handleNumber = (num: string) => {
    if (display === '0' || display === 'Error') {
      setDisplay(num);
      setExpression(num);
    } else {
      setDisplay(display + num);
      setExpression(expression + num);
    }
  };

  const handleOperator = (op: string) => {
    if (display === 'Error') {
      setDisplay('0');
      setExpression('');
      return;
    }
    setDisplay(display + ' ' + op + ' ');
    setExpression(expression + op);
  };

  const handleClear = () => {
    setDisplay('0');
    setExpression('');
  };

  const handleDelete = () => {
    if (display.length > 1 && display !== 'Error') {
      const newDisplay = display.slice(0, -1);
      setDisplay(newDisplay || '0');
      setExpression(expression.slice(0, -1));
    } else {
      setDisplay('0');
      setExpression('');
    }
  };

  const handleEquals = () => {
    try {
      // Safe evaluation using Function constructor
      const result = Function('"use strict"; return (' + expression + ')')();
      const resultStr = result.toString();
      
      setHistory([...history, { expression: display, result: resultStr }]);
      setDisplay(resultStr);
      setExpression(resultStr);
    } catch (error) {
      setDisplay('Error');
      setExpression('');
    }
  };

  const handlePercentage = () => {
    try {
      const result = parseFloat(display) / 100;
      setDisplay(result.toString());
      setExpression(result.toString());
    } catch (error) {
      setDisplay('Error');
    }
  };

  const clearHistory = () => {
    setHistory([]);
    setShowHistory(false);
  };

  const getWeatherIcon = () => {
    if (!weather) return <Cloud className="w-4 h-4" />;
    
    switch (weather.condition.toLowerCase()) {
      case 'rain':
        return <CloudRain className="w-4 h-4" />;
      case 'snow':
        return <CloudSnow className="w-4 h-4" />;
      case 'clear':
        return <Sun className="w-4 h-4" />;
      default:
        return <Cloud className="w-4 h-4" />;
    }
  };

  const handleCameraClick = () => {
    // Open camera
    cameraInputRef.current?.click();
  };

  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && canvasRef.current) {
      const reader = new FileReader();
      
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = canvasRef.current;
          if (!canvas) return;
          
          const ctx = canvas.getContext('2d');
          if (!ctx) return;

          // Set canvas size to match image
          canvas.width = img.width;
          canvas.height = img.height;

          // Draw image
          ctx.drawImage(img, 0, 0);

          // Add history number watermark
          const historyNumber = history.length + 1;
          
          // Background for text
          ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
          ctx.fillRect(10, 10, 200, 60);
          
          // Draw history number
          ctx.fillStyle = '#FCD34D'; // Yellow color
          ctx.font = 'bold 32px Arial';
          ctx.fillText(`History #${historyNumber}`, 20, 50);

          // Convert canvas to blob and download
          canvas.toBlob((blob) => {
            if (blob) {
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = `document_history_${historyNumber}.jpg`;
              link.click();
              URL.revokeObjectURL(url);
              
              alert(`Photo saved with History #${historyNumber}`);
            }
          }, 'image/jpeg', 0.95);
        };
        
        if (event.target?.result) {
          img.src = event.target.result as string;
        }
      };
      
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Colorful Background - Previous Colors Restored */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
        <div className="absolute top-0 left-0 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-0 left-20 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
      </div>

      {/* Calculator Container */}
      <div className="relative z-10 w-full max-w-md">
        {/* History Panel */}
        {showHistory && (
          <div className="mb-4 backdrop-blur-2xl bg-white/10 rounded-3xl p-6 border border-white/20 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-cyan-400" />
                <h3 className="font-semibold text-white">History</h3>
              </div>
              <button
                onClick={clearHistory}
                className="text-red-400 hover:text-red-300 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-48 overflow-y-auto space-y-2">
              {history.length === 0 ? (
                <p className="text-white/50 text-sm">No history yet</p>
              ) : (
                history.map((item, index) => (
                  <div
                    key={index}
                    className="bg-white/5 rounded-xl p-3 border border-white/10"
                  >
                    <div className="flex justify-between items-start mb-1">
                      <p className="text-yellow-400 font-bold text-xs">History #{index + 1}</p>
                    </div>
                    <p className="text-white/70 text-sm">{item.expression}</p>
                    <p className="text-cyan-400 font-semibold">= {item.result}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Calculator with Black and Yellow Grid */}
        <div className="backdrop-blur-2xl bg-gradient-to-br from-black/80 to-gray-900/80 rounded-3xl p-6 border-4 border-yellow-500 shadow-2xl relative overflow-hidden">
          {/* Yellow Grid Pattern */}
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="w-full h-full" style={{
              backgroundImage: `
                linear-gradient(to right, #eab308 1px, transparent 1px),
                linear-gradient(to bottom, #eab308 1px, transparent 1px)
              `,
              backgroundSize: '20px 20px'
            }}></div>
          </div>

          {/* Display Area */}
          <div className="relative z-10 mb-6 bg-gradient-to-br from-black/70 to-gray-900/70 rounded-2xl p-6 border-2 border-yellow-500/50 backdrop-blur-xl shadow-inner">
            {/* Date and Time Display */}
            <div className="flex items-center gap-2 mb-2 text-yellow-400 text-sm">
              <Calendar className="w-4 h-4" />
              <span>{currentDateTime.toString()}</span>
            </div>
            
            {/* Weather Info */}
            {weather && (
              <div className="flex items-center gap-2 mb-3 text-yellow-300/80 text-sm">
                {getWeatherIcon()}
                <span>{weather.temp}°C</span>
                <span className="mx-1">•</span>
                <span>{weather.city}</span>
              </div>
            )}
            
            {/* Display */}
            <div className="text-right">
              <div className="text-white text-4xl font-light break-all min-h-12">
                {display}
              </div>
            </div>

            {/* History Toggle */}
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="mt-3 flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors text-sm"
            >
              <History className="w-4 h-4" />
              <span>History ({history.length})</span>
            </button>
          </div>

          {/* Button Grid */}
          <div className="grid grid-cols-4 gap-3">
            {/* Row 1 */}
            <button
              onClick={handleClear}
              className="btn-special bg-gradient-to-br from-lime-500 to-green-500 text-slate-900 font-bold"
            >
              AC
            </button>
            <button
              onClick={handleDelete}
              className="btn-special bg-gradient-to-br from-lime-500 to-green-500 text-slate-900 font-bold"
            >
              <Delete className="w-5 h-5 mx-auto" />
            </button>
            <button
              onClick={handlePercentage}
              className="btn-special bg-gradient-to-br from-lime-500 to-green-500 text-slate-900 font-bold"
            >
              %
            </button>
            <button
              onClick={() => handleOperator('/')}
              className="btn-operator bg-gradient-to-br from-lime-500 to-green-500 text-slate-900"
            >
              /
            </button>

            {/* Row 2 */}
            <button onClick={() => handleNumber('7')} className="btn-number">
              7
            </button>
            <button onClick={() => handleNumber('8')} className="btn-number">
              8
            </button>
            <button onClick={() => handleNumber('9')} className="btn-number">
              9
            </button>
            <button
              onClick={() => handleOperator('*')}
              className="btn-operator bg-gradient-to-br from-lime-500 to-green-500 text-slate-900"
            >
              *
            </button>

            {/* Row 3 */}
            <button onClick={() => handleNumber('4')} className="btn-number">
              4
            </button>
            <button onClick={() => handleNumber('5')} className="btn-number">
              5
            </button>
            <button onClick={() => handleNumber('6')} className="btn-number">
              6
            </button>
            <button
              onClick={() => handleOperator('-')}
              className="btn-operator bg-gradient-to-br from-lime-500 to-green-500 text-slate-900"
            >
              -
            </button>

            {/* Row 4 */}
            <button onClick={() => handleNumber('1')} className="btn-number">
              1
            </button>
            <button onClick={() => handleNumber('2')} className="btn-number">
              2
            </button>
            <button onClick={() => handleNumber('3')} className="btn-number">
              3
            </button>
            <button
              onClick={() => handleOperator('+')}
              className="btn-operator bg-gradient-to-br from-lime-500 to-green-500 text-slate-900"
            >
              +
            </button>

            {/* Row 5 - Camera Button replaces 00 */}
            <button 
              onClick={handleCameraClick}
              className="btn-camera bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white"
            >
              <Camera className="w-5 h-5 mx-auto" />
            </button>
            <button onClick={() => handleNumber('0')} className="btn-number">
              0
            </button>
            <button onClick={() => handleNumber('.')} className="btn-number">
              .
            </button>
            <button
              onClick={handleEquals}
              className="btn-equals bg-gradient-to-br from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500"
            >
              =
            </button>
          </div>

          {/* Hidden Camera Input */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handlePhotoCapture}
            className="hidden"
          />
          
          {/* Hidden Canvas for Photo Processing */}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </div>

      <style>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }

        .animate-blob {
          animation: blob 7s infinite;
        }

        .animation-delay-2000 {
          animation-delay: 2s;
        }

        .animation-delay-4000 {
          animation-delay: 4s;
        }

        .btn-number {
          padding: 1.25rem;
          border-radius: 1rem;
          font-size: 1.25rem;
          font-weight: 300;
          color: white;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05));
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.18);
          transition: all 0.3s ease;
          box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.2);
        }

        .btn-number:hover {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.1));
          transform: translateY(-2px);
          box-shadow: 0 12px 40px 0 rgba(0, 0, 0, 0.3);
        }

        .btn-number:active {
          transform: translateY(0);
          box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.2);
        }

        .btn-operator {
          padding: 1.25rem;
          border-radius: 1rem;
          font-size: 1.5rem;
          font-weight: 600;
          transition: all 0.3s ease;
          border: 2px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.2);
        }

        .btn-operator:hover {
          transform: translateY(-2px) scale(1.05);
          box-shadow: 0 12px 40px 0 rgba(0, 0, 0, 0.3);
        }

        .btn-operator:active {
          transform: translateY(0) scale(1);
        }

        .btn-special {
          padding: 1.25rem;
          border-radius: 1rem;
          font-size: 1rem;
          transition: all 0.3s ease;
          border: 2px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.2);
        }

        .btn-special:hover {
          transform: translateY(-2px) scale(1.05);
          box-shadow: 0 12px 40px 0 rgba(0, 0, 0, 0.3);
        }

        .btn-special:active {
          transform: translateY(0) scale(1);
        }

        .btn-equals {
          padding: 1.25rem;
          border-radius: 1rem;
          font-size: 1.5rem;
          font-weight: 700;
          color: white;
          transition: all 0.3s ease;
          border: 2px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 8px 32px 0 rgba(255, 120, 0, 0.4);
        }

        .btn-equals:hover {
          transform: translateY(-2px) scale(1.05);
          box-shadow: 0 12px 40px 0 rgba(255, 120, 0, 0.6);
        }

        .btn-equals:active {
          transform: translateY(0) scale(1);
        }

        .btn-camera {
          padding: 1.25rem;
          border-radius: 1rem;
          font-size: 1.5rem;
          font-weight: 700;
          color: white;
          transition: all 0.3s ease;
          border: 2px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 8px 32px 0 rgba(255, 120, 0, 0.4);
        }

        .btn-camera:hover {
          transform: translateY(-2px) scale(1.05);
          box-shadow: 0 12px 40px 0 rgba(255, 120, 0, 0.6);
        }

        .btn-camera:active {
          transform: translateY(0) scale(1);
        }
      `}</style>
    </div>
  );
}