import { CustomSlicePipe } from "../custom-slice.pipe";

describe('Custom Slice Pipe', () =>{
  it('Should Slice a string upto a Maximum limit from the start', ()=>{
    const testString: string = 'This is a sample string';
    const limit: number = 4;
    const slicePipe = new CustomSlicePipe();
    const slicedString = slicePipe.transform(testString,limit);
    expect(slicedString).toBe('This');
  });

  it('If undefined is passed as pipe undefined has to be returned', ()=>{
    const testString: string = undefined;
    const limit: number = 4;
    const slicePipe = new CustomSlicePipe();
    const slicedString = slicePipe.transform(testString,limit);
    expect(slicedString).toBe(undefined);
  });
});