// style.js
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eaf2f8',
    alignItems: 'center',
    justifyContent: 'center',
    
  },
  svg: {
    backgroundColor: '#d0e6f7',
    borderWidth: 2,
    borderColor: '#1b4f72',
  },
 
  button: {
    left:'23%',
    position:'relative',
    width:'50%',
    top:'70%',
    backgroundColor: '#3498db',
    paddingVertical: 15,
    textAlign:'center',
    margin: 5,
    marginTop:50,
    borderRadius: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign:'center'
  },
  text: {
    marginTop: 20,
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  score:{
    right:'35%',
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2c3e50',

  },
  controls: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    marginVertical: 8,
  },
  buttonUP: {
    width: 60,
    height: 60,
    borderRadius: 30,        // demi‑taille = cercle
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    marginTop:50,
  },
  buttonDown: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  buttonLeft: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 100,
  },
  buttonRight: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },
});
