const {DataTypes}=require('sequelize');
const sequelize=require('./index');

const User=sequelize.define('User',{
    email:{
        type: DataTypes.STRING(32),
        allowNull: false,
        unique: true
    },
    username:{
        type: DataTypes.STRING(32),
        allowNull:false,
    },
    userLastName:{
        type: DataTypes.STRING(32),
        allowNull:false,
    },
    password:
    {
        type: DataTypes.STRING,
        allowNull:false,
    }
});

module.exports=User;
