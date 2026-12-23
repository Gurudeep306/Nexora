import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); long n = (long) in.nval;
        long sum = 0;
        for (long i = 0; i < n; i++) { in.nextToken(); sum += (long) in.nval; }
        System.out.println(n * (n + 1) / 2 - sum);   // the full 0..n sum minus what is there
    }
}
