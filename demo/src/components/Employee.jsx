import axios from 'axios'
function Employee(){
  function showEmployees(){
  axios
  .get("https://jsonplaceholder.typicode.com/users") 
  .then((res)=> console.log(res.data))
  .catch((err)=> console.log(err));
  }
  return (
  <div>
    <h1>List of employees</h1>
    <button onClick={showEmployees}>Show list</button>
  </div>
  );
}

export default Employee