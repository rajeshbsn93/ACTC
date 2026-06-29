export const environment = {
  production: true,
  /**
   * ##Local (staging)  
   */
  apiEndPoint: "http://192.168.23.254:8034/api/",
  /**
   * ##Public (staging)
   */
  // apiEndPoint: "http://59.179.29.58:9891/api/",
  // apiEndPoint: "http://59.179.29.58:9891/NSRS_CoreAPI/api/",

  /**
   * ##Production
   */
  // apiEndPoint: "https://actc.kheloindia.gov.in/nsrscoreapi/api/",
  
  secretPasswordKey: 'Eth@n01',
  enc_Key: '7739826323491690',
  ency_iv: '7739826323491690',
};

export const environment2 = {
  production: true,
  /**
   * ##Local (staging)
   */

  //port - 72
  apiEndPoint: "http://192.168.23.254:1001/api/",

  /**
   * ##Public (staging)
   */
  // apiEndPoint: "http://59.179.29.58:3690/api/",
  // apiEndPoint: "http://59.179.29.58:3690/actc_API/api/",


  /**
   * ##Production
   */
  // apiEndPoint: "https://actc.kheloindia.gov.in/actccoreapi/api/"
}
