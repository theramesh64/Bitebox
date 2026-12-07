let n=1;


function onbtnclick()
{
    const input=document.getElementById("input");
   let n= input.value;

   const box=document.getElementById("box");

   if(n==1)
    box.style
{
    if(n==1)
{
    box.style.backgroundColor= "red";
}
else if (n==2)
{
   box.style.backgroundColor= "blue";
}
else if (n==3)
{
   box.style.backgroundColor= "yellow";
}
else
{
    alert("Invalid selection");
}
}

function changeshape(value) {
    const box = document.getElementById("box");
    box.style.borderRadius = value;
}