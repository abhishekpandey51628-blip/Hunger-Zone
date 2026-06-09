const input=document.getElementById("searchInput");

if(input){
    const handleSearch=debounce(function(){
        const query=this.value;

        fetch(`/search?query=${query}`).then(res=>res.json())
        .then(data=>updateUI(data));
    },400);

    input.addEventListener("input",handleSearch);
}