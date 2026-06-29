import { Injectable } from '@angular/core';
import { INSFInfo } from 'src/app/inner-pages/manage-actc/manage-actc-list/manage-actc-list.component';
import { IUserCredentials } from '../interface/common.interface';
import { IUser } from '../interface/user.interface';
import { EncryptionService } from './encryption.service';
import { IndividualGetProposalList } from './proposals.service';

@Injectable({
  providedIn: 'any'
})
export class StorageService {

  constructor(private _encryption: EncryptionService) { }

  setUserData(userdata: IUser) {
    let encryptedData = this._encryption.encryptionAES(JSON.stringify(userdata));
    sessionStorage.setItem('loggedin_user', encryptedData);
  }

  getUserData() {
    let dencryptedData: string = this._encryption.decryptionAES(sessionStorage.getItem('loggedin_user')!);
    if (dencryptedData == "error") return null;
    else return JSON.parse(dencryptedData) as IUser;
  }

  SetUserNameAndId(userdata: any) {
    let encryptedData = this._encryption.encryptionAES(JSON.stringify(userdata));
    sessionStorage.setItem('loggedin_user', encryptedData);
  }

  GetUserNameAndId() {
    let dencryptedData = this._encryption.decryptionAES(sessionStorage.getItem('loggedin_user')!);
    var userdata = JSON.parse(dencryptedData) as IUser;
    return userdata;
  }

  /**
   * Setter method for nsfinfo
   * @interface INSFInfo
   * @param nsfData 
   */
  SetNsfInfo(nsfData: INSFInfo) {
    let encryptData = this._encryption.encryptionAES(JSON.stringify(nsfData));
    sessionStorage.setItem("nsfInfo", encryptData);
  }

  /**
   * Getter method for nsfinfo
   * @interface INSFInfo 
   */
  GetNsfInfo() {
    const getNsfInfo = sessionStorage.getItem('loggedin_user');
    let decryptedData = this._encryption.decryptionAES(getNsfInfo);
    return JSON.parse(decryptedData) as INSFInfo
  }

  SetUserMobileNumberWithResponse(mobileNumber: any, response: any) {
    let encryptedData = this._encryption.encryptionAES(JSON.stringify({ mobileNumber, response }));
    sessionStorage.setItem('user_mobilenumber', encryptedData);
  }

  GetUserMobileNumberWithReponse() {
    let dencryptedData = this._encryption.decryptionAES(sessionStorage.getItem('user_mobilenumber')!);
    var userdata = JSON.parse(dencryptedData);
    return userdata;
  }

  SetUserDetailAfterLogin(userDetailData: any) {
    let encryptedData = this._encryption.encryptionAES(JSON.stringify(userDetailData));
    sessionStorage.setItem('after_login_user_detail', encryptedData);
  }

  GetUserDetailAfterLogin() {
    let dencryptedData = this._encryption.decryptionAES(sessionStorage.getItem('after_login_user_detail'));
    var userdata = JSON.parse(dencryptedData);
    return userdata;
  }

  GetUserAllCredentials(): IUserCredentials {
    let userDetail, userData, result;
    userDetail = this.GetUserDetailAfterLogin();
    userData = this.getUserData();
    result = { ...userDetail, ...userData };
    return result;
  }

  NewGetUserAllCredentials(): IUserCredentials {
    let userDetail, userData, result: IUserCredentials;
    userDetail = this.GetUserDetailAfterLogin();
    userData = this.getUserData();
    result = { ...userDetail, ...userData }
    
    return result
  }

  updateUserData(firstname?: string, lastName?: string) {
    var userdata = JSON.parse(sessionStorage.getItem('loggedin_user')!) as IUser;
    this.setUserData(userdata);
  }

  clearStorage() {
    sessionStorage.clear();
  }

  setPorposalData(proposalListData: IndividualGetProposalList) {
    let EncryptedProposalData = this._encryption.encryptionAES(JSON.stringify(proposalListData));
    sessionStorage.setItem('proposalData', EncryptedProposalData);
  }

  getPorposalData() {
    let porposalData = this._encryption.decryptionAES(sessionStorage.getItem('proposalData'));
    let porposalListData = JSON.parse(porposalData);
    return porposalListData;
  }

}
