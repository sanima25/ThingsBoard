(function($event, widgetContext, entityId, entityName, additionalParams, entityLabel) {

    const jsonInputData = widgetContext.data;

    // เก็บข้อมูลทั้งหมด โดยใช้ timestamp เป็น key
    let mergedData = {};
    let headers = new Set(["timestamp"]); // เก็บชื่อคอลัมน์ทั้งหมด

    // ฟังก์ชันแปลง timestamp เป็นวันที่-เวลา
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

    for (var i = 0; i < jsonInputData.length; i++) {
        const datasource = jsonInputData[i].datasource.name;
        const datakey = jsonInputData[i].dataKey.name;
        const columnName = datasource + "_" + datakey; // ชื่อคอลัมน์ไม่ซ้ำ
        headers.add(columnName);

        for (var j = 0; j < jsonInputData[i].data.length; j++) {
            const ts = jsonInputData[i].data[j][0];
            const value = jsonInputData[i].data[j][1];

            if (!mergedData[ts]) {
                mergedData[ts] = { timestamp: formatTimestamp(ts) }; // แปลงเป็น datetime
            }
            mergedData[ts][columnName] = value;
        }
    }

    // แปลง object → array
    let dataArray = Object.values(mergedData);

    // แปลงเป็น CSV
    function convertToCSV(dataArray, headers) {
        const headerList = Array.from(headers);
        let csv = headerList.join(",") + "\n";

        for (let i = 0; i < dataArray.length; i++) {
            let row = [];
            for (let h of headerList) {
                row.push(dataArray[i][h] !== undefined ? dataArray[i][h] : "");
            }
            csv += row.join(",") + "\n";
        }
        return csv;
    }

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

    // export ไฟล์เดียว
    const csvFile = convertToCSV(dataArray, headers);
    downloadCSV("All_Data", csvFile);
    console.log("All_Data.csv saved successfully");

})( $event, widgetContext, entityId, entityName, additionalParams, entityLabel );
