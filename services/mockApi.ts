import { ServerStats, DiscordStats } from '../types';

export const fetchServerStats = async (): Promise<ServerStats> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        online: Math.floor(Math.random() * (128 - 80) + 80),
        max: 128,
        queue: 3,
        status: 'online'
      });
    }, 1000);
  });
};

export const fetchDiscordStats = async (): Promise<DiscordStats> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        members: 5432,
        online: 1205,
        inVoice: 142
      });
    }, 1000);
  });
};