// Custom Action Function: Export Widget Data to CSV
// Available variables: $event, widgetContext, entityId, entityName, additionalParams, entityLabel

(function($event, widgetContext, entityId, entityName, additionalParams, entityLabel) {

    // ดึงข้อมูลจาก widget
    const jsonInputData = widgetContext.data;
    console.log(jsonInputData);
    let jsonData = [];
    
    // ฟังก์ชันแปลง timestamp → datetime
    function formatTimestamp(ts) {
        const date = new Date(ts);
        const pad = (n) => n.toString().padStart(2, "0");
        return (
            date.getFullYear() + "-" +
            pad(date.getMonth() + 1) + "-" +
            pad(date.getDate()) + " " +
            pad(date.getHours()) + ":" +
            pad(date.getMinutes()) + ":" +
            pad(date.getSeconds())
        );
    }

    // loop datasources ทั้งหมด
    for (var i = 0; i < jsonInputData.length; i++) {
        var dataArray = [];
        for (var j = 0; j < jsonInputData[i].data.length; j++) {
            // [0] = timestamp, [1] = value
            const ts = jsonInputData[i].data[j][0];
            const value = jsonInputData[i].data[j][1];
            dataArray.push([formatTimestamp(ts), value]); // ✅ timestamp → datetime
        }
        jsonData.push({
            "filename": jsonInputData[i].datasource.name,
            "dataname": jsonInputData[i].dataKey.name,
            "data": dataArray
        });
        console.log(jsonData);
    }

    // ฟังก์ชันแปลง array เป็น CSV string
    function convertToCSV(dataArray) {
        let csv = "timestamp,value\n";
        for (let i = 0; i < dataArray.length; i++) {
            csv += dataArray[i][0] + "," + dataArray[i][1] + "\n";
        }
        return csv;
    }

    // ฟังก์ชัน trigger download
    function downloadCSV(filename, csvContent) {
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", filename + ".csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    // loop export ทีละ datasource
    jsonData.forEach(item => {
        if (item.dataname === 'temperature_interval') {   // ✅ เงื่อนไขกรอง datakey
            const filename = item.filename + "_" + item.dataname;
            const csvFile = convertToCSV(item.data);
            downloadCSV(filename, csvFile);
            console.log(`${filename}.csv saved successfully`);
        }
    });

})( $event, widgetContext, entityId, entityName, additionalParams, entityLabel );
