import { AppRegistry } from 'react-native';
import { name as appName } from './app.json';
import { CommercialRoot } from './src/app/composition/commercial';

AppRegistry.registerComponent(appName, () => CommercialRoot);
