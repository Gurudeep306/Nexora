import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        char[] d = new BufferedReader(new InputStreamReader(System.in)).readLine().trim().toCharArray();
        int i = d.length - 1;
        while (i >= 0 && d[i] == '9') d[i--] = '0';   // 9 + 1 = 0, carry left
        String out = i < 0 ? "1" + new String(d) : null;   // all nines: one more digit
        if (i >= 0) { d[i]++; out = new String(d); }
        System.out.println(out);
    }
}
