import { grey } from '@mui/material/colors';
import { createTheme } from '@mui/material';
import { loadImage, prepareIcon } from './mapUtil';

import directionSvg from '../../../../assets/media/images/direction.svg';
import backgroundSvg from '../../../../assets/media/images/background.svg';
import animalSvg from '../../../../assets/media/images/icon/animal.svg';
import bicycleSvg from '../../../../assets/media/images/icon/bicycle.svg';
import boatSvg from '../../../../assets/media/images/icon/boat.svg';
import busSvg from '../../../../assets/media/images/icon/bus.svg';
import carSvg from '../../../../assets/media/images/icon/car.svg';
import camperSvg from '../../../../assets/media/images/icon/camper.svg';
import craneSvg from '../../../../assets/media/images/icon/crane.svg';
import defaultSvg from '../../../../assets/media/images/icon/default.svg';
import startSvg from '../../../../assets/media/images/icon/start.svg';
import finishSvg from '../../../../assets/media/images/icon/finish.svg';
import helicopterSvg from '../../../../assets/media/images/icon/helicopter.svg';
import motorcycleSvg from '../../../../assets/media/images/icon/motorcycle.svg';
import personSvg from '../../../../assets/media/images/icon/person.svg';
import planeSvg from '../../../../assets/media/images/icon/plane.svg';
import scooterSvg from '../../../../assets/media/images/icon/scooter.svg';
import shipSvg from '../../../../assets/media/images/icon/ship.svg';
import tractorSvg from '../../../../assets/media/images/icon/tractor.svg';
import trailerSvg from '../../../../assets/media/images/icon/trailer.svg';
import trainSvg from '../../../../assets/media/images/icon/train.svg';
import tramSvg from '../../../../assets/media/images/icon/tram.svg';
import truckSvg from '../../../../assets/media/images/icon/truck.svg';
import vanSvg from '../../../../assets/media/images/icon/van.svg';

export const mapIcons = {
  animal: animalSvg,
  bicycle: bicycleSvg,
  boat: boatSvg,
  bus: busSvg,
  car: carSvg,
  camper: camperSvg,
  crane: craneSvg,
  default: defaultSvg,
  finish: finishSvg,
  helicopter: helicopterSvg,
  motorcycle: motorcycleSvg,
  person: personSvg,
  plane: planeSvg,
  scooter: scooterSvg,
  ship: shipSvg,
  start: startSvg,
  tractor: tractorSvg,
  trailer: trailerSvg,
  train: trainSvg,
  tram: tramSvg,
  truck: truckSvg,
  van: vanSvg,
};

export const mapIconKey = (category) => {
  switch (category) {
    case 'offroad':
    case 'pickup':
      return 'car';
    case 'trolleybus':
      return 'bus';
    default:
      return mapIcons.hasOwnProperty(category) ? category : 'default';
  }
};

export const mapImages = {};

const theme = createTheme({
  palette: {
    neutral: { main: grey[500] },
  },
});

export default async () => {
  const background = await loadImage(backgroundSvg);
  mapImages.background = await prepareIcon(background);
  mapImages.direction = await prepareIcon(await loadImage(directionSvg));
  await Promise.all(Object.keys(mapIcons).map(async (category) => {
    const results = [];
    ['info', 'success', 'error', 'neutral'].forEach((color) => {
      results.push(loadImage(mapIcons[category]).then((icon) => {
        mapImages[`${category}-${color}`] = prepareIcon(background, icon, theme.palette[color].main);
      }));
    });
    await Promise.all(results);
  }));
};
