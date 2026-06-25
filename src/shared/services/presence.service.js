const cacheProvider = require('../cache/CacheProvider');

const SOCKET_IDS_PREFIX = 'socketIds';
const ONLINE_PREFIX = 'online';

function addSocketId(userId, socketId) {
  cacheProvider.add(`${SOCKET_IDS_PREFIX}:${userId}`, socketId);
  cacheProvider.add(`${ONLINE_PREFIX}:${userId}`, socketId);
  return getSocketIds(userId);
}

function removeSocketId(userId, socketId) {
  cacheProvider.rm(`${SOCKET_IDS_PREFIX}:${userId}`, socketId);
  cacheProvider.rm(`${ONLINE_PREFIX}:${userId}`, socketId);
  return getSocketIds(userId);
}

function getSocketIds(userId) {
  return cacheProvider.getAll(`${SOCKET_IDS_PREFIX}:${userId}`);
}

function isUserOnline(userId) {
  return getSocketIds(userId).length > 0;
}

function getOnlineUserIds() {
  return cacheProvider.getKeysByPrefix(`${ONLINE_PREFIX}:`).map((k) => k.replace(`${ONLINE_PREFIX}:`, ''));
}

module.exports = { addSocketId, removeSocketId, getSocketIds, isUserOnline, getOnlineUserIds, SOCKET_IDS_PREFIX };
