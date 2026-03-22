import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { MESSAGE } from '../constants/message.constants';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    console.error('Exception caught by GlobalExceptionFilter:', exception);
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = MESSAGE.ERROR.SOMETHING_WENT_WRONG;

    if (exception instanceof HttpException) {
      status = exception.getStatus();

      const res = exception.getResponse();

      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
        message = (res as any)?.message || message;

        if (Array.isArray(message)) {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          message = message[0];
        }
      }
    }

    response.status(status).json({
      success: false,
      message,
      data: null,
    });
  }
}
