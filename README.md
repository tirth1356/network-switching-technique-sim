# 🌐 Network Switching Techniques Simulator

A beautiful, interactive web application that visualizes three network switching techniques: Circuit Switching, Packet Switching, and Message Switching.

## 📸 Preview

Watch how data travels through networks using different switching methods!

## 🚀 Quick Start

### Prerequisites
- Node.js (version 16 or higher)
- npm (comes with Node.js)

### Installation

1. **Open Terminal/Command Prompt** in this folder

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the application:**
   ```bash
   npm run dev
   ```

4. **Open your browser** and go to:
   ```
   http://localhost:5173
   ```

That's it! 🎉

## 🎮 How to Use

### Basic Controls

1. **Select a Technique** - Click on Circuit, Packet, or Message Switching at the top
2. **Click Start** - Answer a few quick questions (or skip them)
3. **Watch the Animation** - See how data travels through the network
4. **Adjust Settings** - Use the control panel on the right to change:
   - Animation Speed (0.5x to 3x)
   - Number of Nodes (3 to 8)
   - Network Congestion (0% to 100%)

### Compare Mode

1. Click the **"Compare"** button at the top
2. Select a second technique from the dropdown
3. Watch both techniques side-by-side
4. See the comparison panel at the bottom

## 📚 What You'll Learn

### Circuit Switching (Blue) 🔵
- Like making a phone call
- Establishes a dedicated path before sending data
- Shows: Setup → Transfer → Teardown phases

### Packet Switching (Green) 🟢
- Like sending emails
- Breaks data into small packets
- Each packet takes its own route
- Watch packets split and travel independently!

### Message Switching (Purple) 🟣
- Like sending a letter through post offices
- Complete message stops at each router
- Shows "STORING" at each node
- Watch the progress bar fill!

## 🎨 Features

✅ Beautiful animations with smooth transitions
✅ Interactive question system for customized learning
✅ Side-by-side comparison mode
✅ Real-time statistics (delay, throughput, packet loss)
✅ Adjustable network complexity
✅ Responsive design
✅ Educational descriptions

## 📁 Project Structure

```
DC Innovative Assignment/
├── src/
│   ├── components/          # All UI components
│   │   ├── TopNav.jsx      # Top navigation bar
│   │   ├── ControlPanel.jsx # Right side controls
│   │   ├── SimulationArea.jsx # Main canvas
│   │   ├── CircuitSimulation.jsx # Circuit switching
│   │   ├── PacketSimulation.jsx # Packet switching
│   │   ├── MessageSimulation.jsx # Message switching
│   │   ├── StatsPanel.jsx  # Statistics display
│   │   ├── ComparisonPanel.jsx # Comparison info
│   │   └── QuestionModal.jsx # Question popup
│   ├── App.jsx             # Main application
│   ├── main.jsx            # Entry point
│   └── index.css           # Global styles
├── public/                  # Static files
├── package.json            # Dependencies
└── README.md              # This file
```

## 🛠️ Technologies Used

- **React 19** - UI framework
- **Framer Motion 12** - Smooth animations
- **Tailwind CSS 4** - Styling
- **Lucide React** - Beautiful icons
- **Vite 8** - Fast build tool


## 🎯 Tips for Best Experience

### For Learning:
- Start with **Circuit Switching** (simplest)
- Use **1x speed** to see details
- Set **5 nodes** for balanced view
- Keep **congestion at 20%**

### For Demonstration:
- Use **Compare Mode** to show differences
- Set **speed to 1.5x** for faster demos
- Try **different node counts** to show scalability
- Increase **congestion** to show packet loss

### For Testing:
- Set **8 nodes** for complex networks
- Use **100% congestion** for stress testing
- Try **0.5x speed** to see every detail


## 📖 Learning Resources

### Understanding the Techniques:

**Circuit Switching:**
- Used in: Traditional phone networks
- Advantage: Guaranteed bandwidth
- Disadvantage: Wasted resources if idle

**Packet Switching:**
- Used in: Internet, email, web browsing
- Advantage: Efficient resource usage
- Disadvantage: Variable delays

**Message Switching:**
- Used in: Store-and-forward systems
- Advantage: Reliable delivery
- Disadvantage: Higher delays

## 🤝 Contributing

This is an educational project. Feel free to:
- Report bugs
- Suggest improvements
- Add new features
- Improve documentation

## 📝 License

This project is for educational purposes.

## 🎓 Educational Use

Perfect for:
- Computer Networks courses
- Data Communication classes
- Network Engineering students
- Self-learning networking concepts
- Teaching demonstrations

## 💡 Future Enhancements

Potential additions:
- More switching techniques
- Custom network topology editor
- Export simulation results
- Network failure scenarios
- Performance comparison charts
- Mobile-friendly version

**Enjoy learning about network switching techniques!** 🚀

Made with ❤️ for students and educators
