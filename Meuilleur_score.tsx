import React, { useEffect, useState } from 'react';
import {
  SafeAreaView, View,
  Text, FlatList,
  TouchableOpacity, StyleSheet
} from 'react-native';
import SQLite, { SQLiteDatabase } from 'react-native-sqlite-storage';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

SQLite.enablePromise(true);

const DB_NAME = 'SnakeScore.db';
const TABLE_NAME = 'scores';

type RootStackParamList = {
  MeilleurScore: undefined;
};

type NavProp = NativeStackNavigationProp<
  RootStackParamList,
  'MeilleurScore'
>;

interface Props {
  navigation: NavProp;
}

interface ScoreRow {
  id: number;
  score: number;
}

export default function MeilleurScore({ navigation }: Props) {
  const [db, setDb] = useState<SQLiteDatabase | null>(null);
  const [scores, setScores] = useState<ScoreRow[]>([]);

  useEffect(() => {
    SQLite.openDatabase({ name: DB_NAME, location: 'default' })
      .then(database => {
        setDb(database);
        return database;
      })
    
      .catch(err => console.error(err));
  }, []);

  useEffect (() => {
    if (!db) return;
    db.executeSql(
      `SELECT id, score FROM ${TABLE_NAME}
       ORDER BY score DESC
       LIMIT 20;`
    )
      .then(([res]) => {
        const list: ScoreRow[] = [];
        for (let i = 0; i < res.rows.length; i++) {
          list.push(res.rows.item(i) as ScoreRow);
        }
        setScores(list);
      })
  });
  let i=1;
  const renderItem = ({ item }: { item: ScoreRow }) => (
    
    <View style={styles.row}>
      <Text style={styles.rank}>{i++}</Text>
      <Text style={styles.score}>{item.score}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Top 10 Scores</Text>
      <FlatList
        data={scores}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
        ListEmptyComponent={<Text>Aucun score</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1, borderColor: '#ccc'
  },
  rank: { fontSize: 18 },
  score: { fontSize: 18, fontWeight: '600' },
  button: {
    marginTop: 20, backgroundColor: '#2196F3',
    padding: 12, borderRadius: 4
  },
  buttonText: { color: '#fff', textAlign: 'center', fontWeight: '600' }
});
