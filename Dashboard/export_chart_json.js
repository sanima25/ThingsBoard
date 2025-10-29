(function($event, widgetContext, entityId, entityName, additionalParams, entityLabel) {

    const jsonInputData = widgetContext.data;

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

    // ฟังก์ชันดาวน์โหลด JSON
    function downloadJSON(filename, jsonContent) {
        const blob = new Blob([jsonContent], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename + ".json";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // สร้าง jsonData จาก widgetContext
    let jsonData = [];

    for (var i = 0; i < jsonInputData.length; i++) {
        const deviceName = (jsonInputData[i].datasource && jsonInputData[i].datasource.entityName)
                           || widgetContext.entityName
                           || "UnknownDevice";

        const datakey = jsonInputData[i].dataKey.name;

        let dataArray = [];
        for (var j = 0; j < jsonInputData[i].data.length; j++) {
            const ts = jsonInputData[i].data[j][0];
            const value = jsonInputData[i].data[j][1];
            dataArray.push({
                ts: ts,
                time: formatTimestamp(ts),
                value: value
            });
        }

        jsonData.push({
            filename: deviceName,
            dataname: datakey,
            data: dataArray
        });
    }

    // loop export ทีละ datasource + เงื่อนไขกรอง key
    jsonData.forEach(item => {
        const allowedKeys = ['temperature_interval']; // ใส่ key ที่ต้องการ
        if (allowedKeys.includes(item.dataname)) {
            const filename = item.filename + "_" + item.dataname;

            // สร้าง JSON object ชั้นบน device + key
            const jsonObj = {
                device: item.filename,
                key: item.dataname,
                data: item.data
            };

            const jsonFile = JSON.stringify(jsonObj, null, 2); // indentation 2
            downloadJSON(filename, jsonFile);
            console.log(`${filename}.json saved successfully`);
        }
    });

})( $event, widgetContext, entityId, entityName, additionalParams, entityLabel );