import { useMutation } from "@tanstack/react-query";
import { generatePrintPdf } from "@/app/services/print.service";


export function useGeneratePrintPdf(){

  return useMutation({

    mutationFn:({
      images,
      copies,
      gapMm
    }:{
      images:string[];
      copies:number;
      gapMm?:number;
    })=>
      generatePrintPdf(
        images,
        copies,
        gapMm
      )

  });

}