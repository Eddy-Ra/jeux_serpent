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
  const [snake, setSnake] = useState([{ x: 15, y: 15 }]);
  const [food, setFood] = useState(generateFood([{ x: 15, y: 15 }]));
  const [gameOver, setGameOver] = useState(false);
  const [direction, setDirection] = useState('RIGHT');
  const [nextDirection, setNextDirection] = useState('RIGHT');
  const [score, setScore] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const { vitesse } = route.params;
  const [db, setDb] = useState<SQLiteDatabase | null>(null);

  // Initialize database and tables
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


  function generateFood(snakeArr: { x: number; y: number }[]) {
    let newFood;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (snakeArr.some(s => s.x === newFood.x && s.y === newFood.y));
    return newFood;
  }

  const moveSnake = () => {
    setSnake(prev => {
      const head = prev[0];

      // RK4 integration step
      const dt = 1;
      const floated = rk4Step(head, nextDirection, dt);
      const newHead = { x: Math.round(floated.x), y: Math.round(floated.y) };
      setDirection(nextDirection);

      // Boundary collision
      if (
        newHead.x < 0 || newHead.x >= GRID_SIZE ||
        newHead.y < 0 || newHead.y >= GRID_SIZE
      ) {
        setGameOver(true);
        return prev;
      }

      const newSnake = [newHead, ...prev];

      // Food collision
      if (newHead.x === food.x && newHead.y === food.y) {
        setFood(generateFood(newSnake));
        setScore(s => s + 1);
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  };

  // Game loop
  useEffect(() => {
    if (gameOver) {
      saveScore(score);
      Alert.alert('Game Over!', 'Play again?', [
        { text: 'Yes', onPress: resetGame },
        { text: 'No',  onPress: () => navigation.navigate('Home') }
      ]);
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(moveSnake, vitesse);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [gameOver, nextDirection, vitesse]);

  const changeDirection = (newDir: string) => {
    setNextDirection(prev => {
      const opposites: any = { UP: 'DOWN', DOWN: 'UP', LEFT: 'RIGHT', RIGHT: 'LEFT' };
      return opposites[prev] === newDir ? prev : newDir;
    });
  };

  const resetGame = () => {
    setScore(0);
    setSnake([{ x: 15, y: 15 }]);
    setFood(generateFood([{ x: 15, y: 15 }]));
    setDirection('RIGHT');
    setNextDirection('RIGHT');
    setGameOver(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.score}>Score: {score}</Text>
      <Svg height={GAME_HEIGHT} width={GAME_WIDTH} style={styles.svg}>
        {snake.map((seg, i) => (
          <Rect
            key={i}
            x={seg.x * CELL_SIZE}
            y={seg.y * CELL_SIZE}
            width={CELL_SIZE}
            height={CELL_SIZE}
            fill={i === 0 ? 'darkgreen' : 'green'}
            stroke="black"
          />
        ))}
        <Rect
          x={food.x * CELL_SIZE}
          y={food.y * CELL_SIZE}
          width={CELL_SIZE}
          height={CELL_SIZE}
          fill="red"
          stroke="black"
        />
      </Svg>

      <View style={styles.controls}>
        <TouchableOpacity style={styles.buttonUP} onPress={() => changeDirection('UP')}>
          <Text style={styles.buttonText}>UP</Text>
        </TouchableOpacity>
        <View style={styles.row}>
          <TouchableOpacity style={styles.buttonLeft} onPress={() => changeDirection('LEFT')}>
            <Text style={styles.buttonText}>LEFT</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonRight} onPress={() => changeDirection('RIGHT')}>
            <Text style={styles.buttonText}>RIGHT</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.buttonDown} onPress={() => changeDirection('DOWN')}>
          <Text style={styles.buttonText}>DOWN</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
