const {DataTypes}=require('sequelize');
const sequelize=require('./index');
const User=require('./User');

const Message=sequelize.define('Message',{
    content:{
        type: DataTypes.TEXT,
        allowNull: false,
    }
},
{paranoid:true});

User.hasMany(Message);
Message.belongsTo(User);

module.exports=Message;