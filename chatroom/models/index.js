const {Sequelize} = require('sequelize');

const sequelize = new Sequelize('chatdb', 'chatuser', 'REMOVED',{
    host: 'localhost',
    port: 3306,
    dialect: 'mariadb',
    logging: false
});

module.exports = sequelize;
