let employees=[
    {
        id:1 , name: "Arun",
    },
    {
        id :2, name:"John",
    },
];

const getEmployees=(req,res) => {
    res.json(employees);
};
module.exports={
    getEmployees
};
