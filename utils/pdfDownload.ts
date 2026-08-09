import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";


export async function downloadPdf(
 url:string
){

 const fileUri =
 FileSystem.documentDirectory +
 "printpix.pdf";


 const result =
 await FileSystem.downloadAsync(
   url,
   fileUri
 );


 if(await Sharing.isAvailableAsync()){

   await Sharing.shareAsync(
    result.uri,
    {
      mimeType:"application/pdf"
    }
   );

 }


 return result.uri;

}