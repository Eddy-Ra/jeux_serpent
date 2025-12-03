import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert, BackHandler } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { styles } from './style';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import SQLite, { SQLiteDatabase } from 'react-native-sqlite-storage';

// --- Runge-Kutta 4 helper functions ---
function deriv(state: { x: number; y: number }, dir: string) {
  switch (dir) {
    case 'UP':    return { dx: 0,  dy: -1 };
    case 'DOWN':  return { dx: 0,  dy:  1 };
    case 'LEFT':  return { dx: -1, dy:  0 };
    case 'RIGHT': return { dx:  1, dy:  0 };
    default:      return { dx: 0,  dy:  0 };
  }
}

function rk4Step(
  state: { x: number; y: number },
  dir: string,
  dt: number
): { x: number; y: number } {
  const k1 = deriv(state, dir);
  const s2 = { x: state.x + k1.dx * dt/2, y: state.y + k1.dy * dt/2 };
  const k2 = deriv(s2, dir);
  const s3 = { x: state.x + k2.dx * dt/2, y: state.y + k2.dy * dt/2 };
  const k3 = deriv(s3, dir);
  const s4 = { x: state.x + k3.dx * dt,   y: state.y + k3.dy * dt   };
  const k4 = deriv(s4, dir);

  return {
    x: state.x + (dt/6) * (k1.dx + 2*k2.dx + 2*k3.dx + k4.dx),
    y: state.y + (dt/6) * (k1.dy + 2*k2.dy + 2*k3.dy + k4.dy)
  };
}

const GRID_SIZE = 50;
const CELL_SIZE = 10;
const GAME_WIDTH = GRID_SIZE * CELL_SIZE;
const GAME_HEIGHT = GRID_SIZE * CELL_SIZE;

type RootStackParamList = {
  home: undefined;
};

type ChoixNavigationProp = NativeStackNavigationProp<RootStackParamList, 'home'>;

interface ChoixProps {
  navigation: ChoixNavigationProp;
  route: any;
}

const DB_NAME = 'SnakeScore.db';
const TABLE_SCORE = 'scores';
const TABLE_CONTINUE = 'CONTINUER';

export default function Nouveau({ navigation, route }: ChoixProps) {
  const [segments, setSegments] = useState([]);
    const [food, setFood] = useState(generateFood);
    const [direction, setDirection] = useState(INITIAL_DIRECTION);
    const [gameOver, setGameOver] = useState(false);
    const [score, setScore] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const position = useRef({ x: GRID_SIZE / 2, y: GRID_SIZE / 2 });
    const gameLoopRef = useRef();
    const tailHistory = useRef([]);
    const joystickPosition = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
   useEffect(() => {
      SQLite.openDatabase({ name: DB_NAME, location: 'default' })
        .then(database => {
          setDb(database);
          database.transaction(tx => {
            tx.executeSql(
              `CREATE TABLE IF NOT EXISTS ${TABLE_CONTINUE} (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                score INTEGER NOT NULL,
                game INTEGER NOT NULL,
                snx INTEGER,
                sny INTEGER,
                foodx INTEGER,
                foody INTEGER,
                vitesse INTEGER
              );`
            );
            tx.executeSql(
              `CREATE TABLE IF NOT EXISTS ${TABLE_SCORE} (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                score INTEGER NOT NULL
              );`
            );
          });
        })
        .catch(err => console.error('Erreur ouverture BDD:', err));
    }, []);
  
    // Handle Android back button
    useEffect(() => {
      const backHandler = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
      return () => backHandler.remove();
    }, [snake, food, score]);
  
    const handleBackPress = () => {
     
      return false;
    };
  
    const saveScore = (sc: number) => {
      if (!db) return;
      db.executeSql(`INSERT INTO ${TABLE_SCORE} (score) VALUES (?);`, [sc])
        .catch(err => console.error('Insert score error:', err));
    };
  
  
    useEffect(() => {
      const initialSegments = [];
      for (let i = 0; i < INITIAL_LENGTH; i++) {
        initialSegments.push({
          x: position.current.x - i * SEGMENT_DISTANCE,
          y: position.current.y,
        });
      }
      setSegments(initialSegments);
    }, []);
  
    const panResponder = useRef(
      PanResponder.create({
        onMoveShouldSetPanResponder: () => true,
        onPanResponderMove: (evt, gestureState) => {
          const radius = 40;
          let dx = gestureState.dx;
          let dy = gestureState.dy;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance > 5) {
            if (distance > radius) {
              dx = (dx / distance) * radius;
              dy = (dy / distance) * radius;
            }
            joystickPosition.setValue({ x: dx, y: dy });
  
            const normalizedDir = {
              x: dx / radius,
              y: dy / radius,
            };
            
            const angle = Math.atan2(normalizedDir.y, normalizedDir.x);
            const limitedAngle = Math.round(angle / (Math.PI / 8)) * (Math.PI / 8);
            
            setDirection({
              x: Math.cos(limitedAngle),
              y: Math.sin(limitedAngle),
            });
          }
        },
        onPanResponderRelease: () => {
          Animated.spring(joystickPosition, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
          }).start();
        },
      })
    ).current;
  
    function generateFood() {
      return {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
        color: hsl(${Math.random() * 360}, 100%, 50%),
        radius: 0.3 + Math.random() * 0.4,
      };
    }
  
    const moveSnake = () => {
      if (gameOver || isPaused) return;
  
      const speed = 0.15;
      position.current.x += direction.x * speed;
      position.current.y += direction.y * speed;
  
      if (position.current.x < 0) position.current.x = GRID_SIZE;
      if (position.current.x > GRID_SIZE) position.current.x = 0;
      if (position.current.y < 0) position.current.y = GRID_SIZE;
      if (position.current.y > GRID_SIZE) position.current.y = 0;
  
      tailHistory.current.unshift({
        x: position.current.x,
        y: position.current.y,
      });
      
      if (tailHistory.current.length > segments.length * 3) {
        tailHistory.current.pop();
      }
  
      const newSegments = segments.map((_, i) => {
        const historyIndex = Math.min(
          Math.floor(i / SEGMENT_DISTANCE),
          tailHistory.current.length - 1
        );
        return tailHistory.current[historyIndex] || position.current;
      });
  
      setSegments(newSegments);
  
      // Partie modifiée pour l'incrémentation du score
      const head = position.current;
      if (Math.abs(head.x - food.x) < 0.8 && Math.abs(head.y - food.y) < 0.😎 {
        setScore(prev => prev + 1); // Ici on incrémente de 1
        setFood(generateFood());
        
        const lastSegment = segments[segments.length - 1];
        const newSegment = {
          x: lastSegment.x,
          y: lastSegment.y,
        };
        setSegments(prev => [...prev, newSegment]);
      }
  
      for (let i = 10; i < segments.length; i++) {
        if (Math.abs(head.x - segments[i].x) < 0.7 && Math.abs(head.y - segments[i].y) < 0.7) {
          setGameOver(true);
          break;
        }
      }
    };
  
    useEffect(() => {
      gameLoopRef.current = moveSnake;
    });
  
    useEffect(() => {
      const interval = setInterval(() => {
        gameLoopRef.current();
      }, GAME_SPEED);
      return () => clearInterval(interval);
    }, []);
  
    const resetGame = () => {
      position.current = { x: GRID_SIZE / 2, y: GRID_SIZE / 2 };
      const initialSegments = [];
      for (let i = 0; i < INITIAL_LENGTH; i++) {
        initialSegments.push({
          x: position.current.x - i * SEGMENT_DISTANCE,
          y: position.current.y,
        });
      }
      setSegments(initialSegments);
      setFood(generateFood());
      setDirection(INITIAL_DIRECTION);
      setGameOver(false);
      setScore(0);
      setIsPaused(false);
      tailHistory.current = [];
    };
  
    useEffect(() => {
      if (gameOver) {
        Alert.alert('Game Over!', Score: ${score}, [
          { text: 'Rejouer', onPress: resetGame },
          { text: 'Quitter', style: 'cancel' },
        ]);
      }
    }, [gameOver]);
  
    const renderSnake = () => {
      return segments.map((segment, index) => {
        const size = CELL_SIZE * (0.8 - index * 0.005);
        const opacity = 1 - index * 0.01;
        
        return (
          <View
            key={index}
            style={[
              styles.snakeSegment,
              {
                left: segment.x * CELL_SIZE - size / 2,
                top: segment.y * CELL_SIZE - size / 2,
                width: size,
                height: size,
                borderRadius: size / 2,
                backgroundColor: rgba(100, 200, 100, ${opacity}),
                borderWidth: 1,
                borderColor: rgba(150, 255, 150, ${opacity}),
                zIndex: segments.length - index,
              },
            ]}
          />
        );
      });
    };
  
    return (
      <View style={styles.container}>
        <StatusBar hidden />
        <View style={styles.header}>
          <Text style={styles.score}>Score: {score}</Text>
          <View style={styles.buttonGroup}>
            <TouchableOpacity
              style={[
                styles.button,
                isPaused ? styles.resumeButton : styles.pauseButton,
              ]}
              onPress={() => setIsPaused(!isPaused)}
            >
              <Text style={styles.buttonText}>{isPaused ? '▶' : '⏸'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.resetButton]}
              onPress={resetGame}
            >
              <Text style={styles.buttonText}>↻</Text>
            </TouchableOpacity>
          </View>
        </View>
  
        <View style={styles.gameBoard}>
          <View
            style={[
              styles.food,
              {
                left: food.x * CELL_SIZE - food.radius * CELL_SIZE / 2,
                top: food.y * CELL_SIZE - food.radius * CELL_SIZE / 2,
                width: food.radius * CELL_SIZE,
                height: food.radius * CELL_SIZE,
                borderRadius: (food.radius * CELL_SIZE) / 2,
                backgroundColor: food.color,
              },
            ]}
          />
          {renderSnake()}
        </View>
  
        <View style={styles.joystickContainer}>
          <View style={styles.joystickBackground}>
            <Animated.View
              {...panResponder.panHandlers}
              style={[
                styles.joystickThumb,
                {
                  transform: [
                    { translateX: joystickPosition.x },
                    { translateY: joystickPosition.y },
                  ],
                },
              ]}
            />
          </View>
        </View>
      </View>
    );
  };
  
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#121212',
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 15,
      backgroundColor: '#1E1E1E',
    },
    score: {
      color: '#FFFFFF',
      fontSize: 20,
      fontWeight: 'bold',
    },
    buttonGroup: {
      flexDirection: 'row',
    },
    button: {
      width: 50,
      height: 50,
      borderRadius: 25,
      justifyContent: 'center',
      alignItems: 'center',
      marginLeft: 10,
    },
    pauseButton: {
      backgroundColor: '#FFC107',
    },
    resumeButton: {
      backgroundColor: '#4CAF50',
    },
    resetButton: {
      backgroundColor: '#F44336',
    },
    buttonText: {
      fontSize: 20,
      color: '#FFF',
      fontWeight: 'bold',
    },
    gameBoard: {
      width: Dimensions.get('window').width,
      height: Dimensions.get('window').width,
      backgroundColor: '#000',
      position: 'relative',
      overflow: 'hidden',
    },
    food: {
      position: 'absolute',
      shadowColor: '#FFF',
      shadowRadius: 5,
      shadowOpacity: 0.8,
      shadowOffset: { width: 0, height: 0 },
      elevation: 5,
    },
    snakeSegment: {
      position: 'absolute',
    },
    joystickContainer: {
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 20,
      paddingBottom: 40,
    },
    joystickBackground: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: 'rgba(51, 51, 51, 0.7)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    joystickThumb: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(136, 136, 136, 0.9)',
    },
  });
  
  export default Nouveau;