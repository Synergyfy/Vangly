import { IsNotEmpty, IsString, Length, Matches } from 'class-validator';

export class VerifyResetOtpDto {
  @IsNotEmpty()
  @Matches(/^\+?[1-9]\d{1,14}$/, { message: 'phone must be in E.164 format' })
  phone!: string;

  @IsNotEmpty()
  @IsString()
  @Length(6, 6)
  @Matches(/^\d{6}$/, { message: 'otp must be a 6-digit number' })
  otp!: string;
}
