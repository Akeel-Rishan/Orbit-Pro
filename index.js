/**
 * @format
 */

import { AppRegistry } from 'react-native';
import { name as appName } from './app.json';
import { createAcademicRoot } from './src/app/composition/academic';
import { academicDevelopment } from './src/config/academic';

AppRegistry.registerComponent(appName, () =>
  createAcademicRoot(academicDevelopment),
);
